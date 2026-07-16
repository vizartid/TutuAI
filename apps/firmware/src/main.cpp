#include <cstdio>
#include <algorithm>
#include <atomic>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/i2s_std.h"
#include "esp_heap_caps.h"
#include "esp_timer.h"
#include "esp_log.h"
#include "esp_system.h"
#include "esp_psram.h"

/* Headers Modular kita */
#include "config.h"
#include "audio_buffer.h"
#include "dsp_math.h"
#include "vad.h"
#include "ml_engine.h"
#include "scorer.h"

/* Platform setup untuk TFLM */
#include "tensorflow/lite/micro/system_setup.h"

static const char* TAG = "TuturAI";

struct RuntimeStats {
    std::atomic<uint32_t> hopsProcessed{0};
    std::atomic<uint32_t> utterances{0};
    float    lastRms        = 0.0f;
    float    lastEnergy     = 0.0f;
    float    lastZcr        = 0.0f;
    float    lastNoiseFloor = cfg::kNoiseFloorInit;
    bool     speechActive   = false;
    int64_t  lastInferUs    = 0;
    float    hopFps         = 0.0f;
};

/* Global static instances (Tanpa alokasi heap di Hot-path) */
static AudioRingBuffer        g_ring;
static NoiseGate              g_noiseGate;
static VoiceActivityDetector  g_vad;
static UtteranceBuffer        g_utterance;
static InferenceEngine        g_engine;
static RuntimeStats           g_stats;
static MfccExtractor          g_mfcc;

static float g_mfccFrames[cfg::kMaxUtteranceFrames][cfg::kNumMfcc];
static float g_modelFeatures[cfg::kModelFrames][cfg::kModelFeatures];
static i2s_chan_handle_t g_i2sRxChan = nullptr;

static bool i2sInit() {
    i2s_chan_config_t chanCfg = I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_0, I2S_ROLE_MASTER);
    chanCfg.dma_desc_num  = cfg::kI2sDmaDescNum;
    chanCfg.dma_frame_num = cfg::kI2sDmaFrameNum;

    if (i2s_new_channel(&chanCfg, nullptr, &g_i2sRxChan) != ESP_OK) {
        ESP_LOGE(TAG, "i2s_new_channel failed");
        return false;
    }

    i2s_std_config_t stdCfg = {
        .clk_cfg  = I2S_STD_CLK_DEFAULT_CONFIG(cfg::kSampleRateHz),
        .slot_cfg = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_MONO),
        .gpio_cfg = {
            .mclk = I2S_GPIO_UNUSED,
            .bclk = cfg::kPinI2sBclk,
            .ws   = cfg::kPinI2sWs,
            .dout = I2S_GPIO_UNUSED,
            .din  = cfg::kPinI2sDin,
            .invert_flags = {
                .mclk_inv = false,
                .bclk_inv = false,
                .ws_inv   = false,
            },
        },
    };
    stdCfg.slot_cfg.slot_mask = I2S_STD_SLOT_LEFT;

    if (i2s_channel_init_std_mode(g_i2sRxChan, &stdCfg) != ESP_OK) {
        ESP_LOGE(TAG, "i2s_channel_init_std_mode failed");
        return false;
    }
    if (i2s_channel_enable(g_i2sRxChan) != ESP_OK) {
        ESP_LOGE(TAG, "i2s_channel_enable failed");
        return false;
    }
    ESP_LOGI(TAG, "I2S RX ready: %d Hz, 32-bit slot -> int16, DMA %dx%d",
             cfg::kSampleRateHz, cfg::kI2sDmaDescNum, cfg::kI2sDmaFrameNum);
    return true;
}

static void audioCaptureTask(void* arg) {
    static int32_t raw32[cfg::kI2sReadChunk];
    static int16_t pcm16[cfg::kI2sReadChunk];

    while (true) {
        size_t bytesRead = 0;
        const esp_err_t err = i2s_channel_read(g_i2sRxChan, raw32, sizeof(raw32), &bytesRead, portMAX_DELAY);
        if (err != ESP_OK || bytesRead == 0) {
            vTaskDelay(pdMS_TO_TICKS(1));
            continue;
        }
        const int n = static_cast<int>(bytesRead / sizeof(int32_t));
        for (int i = 0; i < n; ++i) {
            pcm16[i] = static_cast<int16_t>(raw32[i] >> 14);
        }
        g_ring.write(pcm16, n);
    }
}

static void finalizeUtterance() {
    const int   nSamples   = g_utterance.length();
    const float durationMs = g_utterance.durationMs();
    const float speechRms  = g_utterance.rms();
    const float noiseRms   = g_vad.noiseFloor();

    if (nSamples < cfg::kFrameLength || durationMs < static_cast<float>(cfg::kMinSpeechMs)) {
        printf("[TuturAI] Utterance rejected: too short (%.0f ms)\n", static_cast<double>(durationMs));
        return;
    }

    const int64_t tFeat0 = esp_timer_get_time();
    const int frames = g_mfcc.extract(g_utterance.samples(), nSamples, g_mfccFrames, cfg::kMaxUtteranceFrames);
    if (frames <= 0) {
        printf("[TuturAI] Feature extraction produced no frames\n");
        return;
    }
    MfccExtractor::normalize(g_mfccFrames, frames);
    const int64_t featUs = esp_timer_get_time() - tFeat0;

    memset(g_modelFeatures, 0, sizeof(g_modelFeatures));
    if (frames >= cfg::kModelFrames) {
        float massSum = 0.0f, weighted = 0.0f;
        for (int f = 0; f < frames; ++f) {
            const float w = fabsf(g_mfccFrames[f][0]) + 1e-3f;
            massSum  += w;
            weighted += w * static_cast<float>(f);
        }
        const int center = static_cast<int>(weighted / massSum);
        int start = util::clampi(center - cfg::kModelFrames / 2, 0, frames - cfg::kModelFrames);
        for (int f = 0; f < cfg::kModelFrames; ++f) {
            memcpy(g_modelFeatures[f], g_mfccFrames[start + f], sizeof(float) * cfg::kNumMfcc);
        }
    } else {
        const int pad = (cfg::kModelFrames - frames) / 2;
        for (int f = 0; f < frames; ++f) {
            memcpy(g_modelFeatures[pad + f], g_mfccFrames[f], sizeof(float) * cfg::kNumMfcc);
        }
    }

    InferenceEngine::Result res{};
    if (!g_engine.invoke(g_modelFeatures, &res)) {
        printf("[TuturAI] Inference failed\n");
        return;
    }
    g_stats.lastInferUs = res.inferenceUs;
    g_stats.utterances.fetch_add(1, std::memory_order_relaxed);

    const PronunciationScorer::Score score = PronunciationScorer::evaluate(
        res.topProb, res.secondProb, g_mfccFrames, frames, durationMs, speechRms, noiseRms);

    const bool accepted = res.topProb >= cfg::kConfidenceThreshold &&
                          res.topIndex != kLabelSilence &&
                          res.topIndex != kLabelUnknown;

    printf("\n");
    printf("==================== TuturAI RESULT ====================\n");
    printf(" Keyword            : %s%s\n", kLabels[res.topIndex], accepted ? "" : "  (below threshold)");
    printf(" Confidence         : %.2f\n", static_cast<double>(res.topProb));
    printf(" Runner-up          : %s (%.2f)\n", kLabels[res.secondIndex], static_cast<double>(res.secondProb));
    printf(" ------------------------------------------------------\n");
    printf(" Speech Duration    : %.0f ms (%d frames)\n", static_cast<double>(durationMs), frames);
    printf(" Speech RMS         : %.1f\n", static_cast<double>(speechRms));
    printf(" Noise Floor RMS    : %.1f\n", static_cast<double>(noiseRms));
    printf(" ------------------------------------------------------\n");
    printf(" Stability          : %.2f\n", static_cast<double>(score.stability));
    printf(" Duration Fitness   : %.2f\n", static_cast<double>(score.duration));
    printf(" Energy / SNR       : %.2f\n", static_cast<double>(score.energy));
    printf(" MFCC Consistency   : %.2f\n", static_cast<double>(score.consistency));
    printf(" Speech Quality     : %.2f\n", static_cast<double>(score.speechQuality));
    printf(" Pronunciation Score: %.1f / 100\n", static_cast<double>(score.pronunciation));
    printf(" ------------------------------------------------------\n");
    printf(" Feature Time       : %lld us\n", static_cast<long long>(featUs));
    printf(" Inference Time     : %lld us\n", static_cast<long long>(res.inferenceUs));
    printf(" Tensor Arena       : %u / %u bytes\n", static_cast<unsigned>(g_engine.arenaUsed()), static_cast<unsigned>(g_engine.arenaSize()));
    printf(" Free Heap          : %u bytes (internal %u)\n", static_cast<unsigned>(esp_get_free_heap_size()), static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL)));
    printf("========================================================\n\n");
}

static void processingTask(void* arg) {
    static int16_t hop[cfg::kVadHopSamples];

    g_vad.init();
    g_utterance.init();

    int64_t  lastStatusUs = esp_timer_get_time();
    uint32_t hopsInWindow = 0;

    while (true) {
        if (!g_ring.read(hop, cfg::kVadHopSamples)) {
            vTaskDelay(pdMS_TO_TICKS(2));
            continue;
        }

        VoiceActivityDetector::HopMetrics m{};
        const VoiceActivityDetector::Event evt = g_vad.processHop(hop, cfg::kVadHopSamples, &m);

        g_noiseGate.apply(hop, cfg::kVadHopSamples, m.rms, m.noiseFloor);

        g_stats.lastRms        = m.rms;
        g_stats.lastEnergy     = m.rms * m.rms * cfg::kVadHopSamples;
        g_stats.lastZcr        = m.zcr;
        g_stats.lastNoiseFloor = m.noiseFloor;
        g_stats.speechActive   = g_vad.inSpeech();
        g_stats.hopsProcessed.fetch_add(1, std::memory_order_relaxed);
        ++hopsInWindow;

        switch (evt) {
            case VoiceActivityDetector::Event::kSpeechStart:
                printf("[TuturAI] Speech start (rms=%.1f zcr=%.3f floor=%.1f)\n",
                       static_cast<double>(m.rms), static_cast<double>(m.zcr), static_cast<double>(m.noiseFloor));
                g_utterance.beginCapture();
                g_utterance.append(hop, cfg::kVadHopSamples);
                break;

            case VoiceActivityDetector::Event::kSpeechContinue:
                if (!g_utterance.append(hop, cfg::kVadHopSamples)) {
                    g_vad.forceEnd();
                    g_utterance.endCapture();
                    printf("[TuturAI] Speech end (max length reached)\n");
                    finalizeUtterance();
                    g_utterance.init();
                }
                break;

            case VoiceActivityDetector::Event::kSpeechEnd:
                g_utterance.append(hop, cfg::kVadHopSamples);
                g_utterance.endCapture();
                printf("[TuturAI] Speech end (%.0f ms captured)\n", static_cast<double>(g_utterance.durationMs()));
                finalizeUtterance();
                g_utterance.init();
                break;

            case VoiceActivityDetector::Event::kNone:
            default:
                g_utterance.feedPreRoll(hop, cfg::kVadHopSamples);
                break;
        }

        const int64_t now = esp_timer_get_time();
        if (now - lastStatusUs >= cfg::kStatusPeriodUs) {
            const float sec = static_cast<float>(now - lastStatusUs) / 1e6f;
            g_stats.hopFps = static_cast<float>(hopsInWindow) / sec;
            hopsInWindow = 0;
            lastStatusUs = now;

            printf("[STATUS] rms=%6.1f energy=%10.0f zcr=%5.3f floor=%6.1f "
                   "speech=%d | infer=%lldus fps=%5.1f | heap=%u int=%u "
                   "arena=%u/%u | ring=%d ovr=%lu utt=%lu\n",
                   static_cast<double>(g_stats.lastRms),
                   static_cast<double>(g_stats.lastEnergy),
                   static_cast<double>(g_stats.lastZcr),
                   static_cast<double>(g_stats.lastNoiseFloor),
                   g_stats.speechActive ? 1 : 0,
                   static_cast<long long>(g_stats.lastInferUs),
                   static_cast<double>(g_stats.hopFps),
                   static_cast<unsigned>(esp_get_free_heap_size()),
                   static_cast<unsigned>(heap_caps_get_free_size(MALLOC_CAP_INTERNAL)),
                   static_cast<unsigned>(g_engine.arenaUsed()),
                   static_cast<unsigned>(g_engine.arenaSize()),
                   g_ring.available(),
                   static_cast<unsigned long>(g_ring.overruns()),
                   static_cast<unsigned long>(g_stats.utterances.load(std::memory_order_relaxed)));
        }
    }
}

extern "C" void app_main(void) {
    printf("\n");
    printf("########################################################\n");
    printf("#  TuturAI TinyML Offline Speech Assessment            #\n");
    printf("#  ESP32-S3 | ESP-IDF | TensorFlow Lite Micro | INT8   #\n");
    printf("########################################################\n");

    const bool psram = esp_psram_is_initialized();
    printf("[BOOT] PSRAM: %s (%u bytes) | Free heap: %u | CPU: %d MHz\n",
           psram ? "yes" : "no",
           psram ? static_cast<unsigned>(esp_psram_get_size()) : 0u,
           static_cast<unsigned>(esp_get_free_heap_size()),
           CONFIG_ESP_DEFAULT_CPU_FREQ_MHZ);

    tflite::InitializeTarget();

    g_ring.init();
    g_mfcc.init();
    g_utterance.init();
    g_vad.init();

    if (!g_engine.init()) {
        ESP_LOGE(TAG, "FATAL: inference engine init failed — halting");
        while (true) vTaskDelay(pdMS_TO_TICKS(1000));
    }

    if (!i2sInit()) {
        ESP_LOGE(TAG, "FATAL: I2S init failed — halting");
        while (true) vTaskDelay(pdMS_TO_TICKS(1000));
    }

    printf("[BOOT] Pipeline: I2S -> ring -> gate -> VAD -> MFCC(%dx%d) -> "
           "TFLM(INT8) -> score\n", cfg::kModelFrames, cfg::kNumMfcc);
    printf("[BOOT] Vocabulary:");
    for (int i = 0; i < cfg::kNumClasses; ++i) printf(" %s", kLabels[i]);
    printf("\n[BOOT] Listening...\n\n");

    xTaskCreatePinnedToCore(audioCaptureTask, "audio_capture",
                            cfg::kCaptureTaskStack, nullptr,
                            cfg::kCaptureTaskPrio, nullptr,
                            cfg::kCaptureTaskCore);

    xTaskCreatePinnedToCore(processingTask, "speech_process",
                            cfg::kProcessTaskStack, nullptr,
                            cfg::kProcessTaskPrio, nullptr,
                            cfg::kProcessTaskCore);
}