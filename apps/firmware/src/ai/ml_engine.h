#ifndef ML_ENGINE_H
#define ML_ENGINE_H

#include <cstdint>
#include "config.h"
#include "tensorflow/lite/micro/micro_mutable_op_resolver.h"
#include "tensorflow/lite/micro/micro_interpreter.h"

class InferenceEngine {
public:
    struct Result {
        int     topIndex;
        float   topProb;
        int     secondIndex;
        float   secondProb;
        float   probs[cfg::kNumClasses];
        int64_t inferenceUs;
    };

    bool init();
    bool invoke(const float features[cfg::kModelFrames][cfg::kModelFeatures], Result* result);
    size_t arenaUsed() const;
    size_t arenaSize() const;

private:
    const tflite::Model* model_       = nullptr;
    tflite::MicroInterpreter* interpreter_ = nullptr;
    tflite::MicroMutableOpResolver<12>     resolver_;
    TfLiteTensor* input_       = nullptr;
    TfLiteTensor* output_      = nullptr;
    uint8_t* arena_       = nullptr;
    bool                                   arenaInPsram_ = false;

    float   inputScale_      = 1.0f;
    int     inputZeroPoint_  = 0;
    float   outputScale_     = 1.0f;
    int     outputZeroPoint_ = 0;

    alignas(alignof(tflite::MicroInterpreter))
    uint8_t interpreterStorage_[sizeof(tflite::MicroInterpreter)];
};

#endif // ML_ENGINE_H