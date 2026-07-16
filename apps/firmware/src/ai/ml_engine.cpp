#include "ml_engine.h"
#include "model_data.h"
#include "esp_heap_caps.h"
#include "esp_timer.h"
#include "esp_log.h"
#include <new>

static const char* ML_TAG = "ML_Engine";

bool InferenceEngine::init() {
    model_ = tflite::GetModel(g_model_data);
    if (model_->version() != TFLITE_SCHEMA_VERSION) {
        ESP_LOGE(ML_TAG, "Model schema v%lu != supported v%d",
                 static_cast<unsigned long>(model_->version()), TFLITE_SCHEMA_VERSION);
        return false;
    }

    arena_ = static_cast<uint8_t*>(heap_caps_malloc(cfg::kTensorArenaSize, MALLOC_CAP_SPIRAM | MALLOC_CAP_8BIT));
    arenaInPsram_ = (arena_ != nullptr);
    if (arena_ == nullptr) {
        arena_ = static_cast<uint8_t*>(heap_caps_malloc(cfg::kTensorArenaSize, MALLOC_CAP_INTERNAL | MALLOC_CAP_8BIT));
    }
    if (arena_ == nullptr) {
        ESP_LOGE(ML_TAG, "Tensor arena allocation failed (%u bytes)", static_cast<unsigned>(cfg::kTensorArenaSize));
        return false;
    }

    if (resolver_.AddConv2D()            != kTfLiteOk) return false;
    if (resolver_.AddDepthwiseConv2D()   != kTfLiteOk) return false;
    if (resolver_.AddFullyConnected()    != kTfLiteOk) return false;
    if (resolver_.AddMaxPool2D()         != kTfLiteOk) return false;
    if (resolver_.AddAveragePool2D()     != kTfLiteOk) return false;
    if (resolver_.AddReshape()           != kTfLiteOk) return false;
    if (resolver_.AddSoftmax()           != kTfLiteOk) return false;
    if (resolver_.AddQuantize()          != kTfLiteOk) return false;
    if (resolver_.AddDequantize()        != kTfLiteOk) return false;
    if (resolver_.AddMean()              != kTfLiteOk) return false;
    if (resolver_.AddAdd()               != kTfLiteOk) return false;
    if (resolver_.AddMul()               != kTfLiteOk) return false;

    interpreter_ = new (interpreterStorage_) tflite::MicroInterpreter(model_, resolver_, arena_, cfg::kTensorArenaSize);

    if (interpreter_->AllocateTensors() != kTfLiteOk) {
        ESP_LOGE(ML_TAG, "AllocateTensors() failed");
        return false;
    }

    input_  = interpreter_->input(0);
    output_ = interpreter_->output(0);

    if (input_->type != kTfLiteInt8 || output_->type != kTfLiteInt8) {
        ESP_LOGE(ML_TAG, "Model must be fully INT8 quantized");
        return false;
    }
    int inElems = 1;
    for (int d = 0; d < input_->dims->size; ++d) {
        inElems *= input_->dims->data[d];
    }
    if (inElems != cfg::kModelInputElements) {
        ESP_LOGE(ML_TAG, "Unexpected input size %d (want %d)", inElems, cfg::kModelInputElements);
        return false;
    }
    int outElems = 1;
    for (int d = 0; d < output_->dims->size; ++d) {
        outElems *= output_->dims->data[d];
    }
    if (outElems != cfg::kNumClasses) {
        ESP_LOGE(ML_TAG, "Unexpected output size %d (want %d)", outElems, cfg::kNumClasses);
        return false;
    }

    inputScale_      = input_->params.scale;
    inputZeroPoint_  = input_->params.zero_point;
    outputScale_     = output_->params.scale;
    outputZeroPoint_ = output_->params.zero_point;

    ESP_LOGI(ML_TAG, "TFLM ready | arena=%u B (%s) used=%u B | in q(s=%.5f zp=%ld)",
             static_cast<unsigned>(cfg::kTensorArenaSize),
             arenaInPsram_ ? "PSRAM" : "internal",
             static_cast<unsigned>(interpreter_->arena_used_bytes()),
             static_cast<double>(inputScale_),
             static_cast<long>(inputZeroPoint_));
    return true;
}

bool InferenceEngine::invoke(const float features[cfg::kModelFrames][cfg::kModelFeatures], Result* result) {
    int8_t* in = input_->data.int8;
    int idx = 0;
    const float invScale = 1.0f / inputScale_;
    for (int f = 0; f < cfg::kModelFrames; ++f) {
        for (int c = 0; c < cfg::kModelFeatures; ++c) {
            const int q = static_cast<int>(lroundf(features[f][c] * invScale)) + inputZeroPoint_;
            in[idx++] = static_cast<int8_t>(util::clampi(q, -128, 127));
        }
    }

    const int64_t t0 = esp_timer_get_time();
    if (interpreter_->Invoke() != kTfLiteOk) {
        ESP_LOGE(ML_TAG, "Invoke() failed");
        return false;
    }
    result->inferenceUs = esp_timer_get_time() - t0;

    const int8_t* out = output_->data.int8;
    int top = 0, second = 0;
    for (int i = 0; i < cfg::kNumClasses; ++i) {
        result->probs[i] = outputScale_ * (static_cast<int>(out[i]) - outputZeroPoint_);
        result->probs[i] = util::clampf(result->probs[i], 0.0f, 1.0f);
    }
    for (int i = 1; i < cfg::kNumClasses; ++i) {
        if (result->probs[i] > result->probs[top]) top = i;
    }
    second = (top == 0) ? 1 : 0;
    for (int i = 0; i < cfg::kNumClasses; ++i) {
        if (i != top && result->probs[i] > result->probs[second]) second = i;
    }
    result->topIndex    = top;
    result->topProb     = result->probs[top];
    result->secondIndex = second;
    result->secondProb  = result->probs[second];
    return true;
}

size_t InferenceEngine::arenaUsed() const {
    return (interpreter_ != nullptr) ? interpreter_->arena_used_bytes() : 0;
}
size_t InferenceEngine::arenaSize() const { return cfg::kTensorArenaSize; }