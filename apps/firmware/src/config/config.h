#ifndef CONFIG_H
#define CONFIG_H

#include <cstdint>
#include "driver/gpio.h"

namespace cfg {

/* ----- Audio format ----- */
constexpr int   kSampleRateHz        = 16000;
constexpr int   kBitsPerSample       = 16;

/* ----- Framing (30 ms frame, 10 ms shift) ----- */
constexpr int   kFrameLengthMs       = 30;
constexpr int   kFrameShiftMs        = 10;
constexpr int   kFrameLength         = (kSampleRateHz * kFrameLengthMs) / 1000;  // 480
constexpr int   kFrameShift          = (kSampleRateHz * kFrameShiftMs)  / 1000;  // 160

/* ----- Spectral analysis ----- */
constexpr int   kFftSize             = 512;
constexpr int   kFftBins             = kFftSize / 2 + 1;                         // 257
constexpr int   kNumMelFilters       = 40;
constexpr int   kNumMfcc             = 13;
constexpr float kPreEmphasis         = 0.97f;
constexpr float kMelLowFreqHz        = 20.0f;
constexpr float kMelHighFreqHz       = 7600.0f;
constexpr float kLogFloor            = 1e-10f;

/* ----- Model geometry ----- */
constexpr int   kModelFrames         = 49;                                       // time steps
constexpr int   kModelFeatures       = kNumMfcc;                                 // 13
constexpr int   kModelInputElements  = kModelFrames * kModelFeatures;            // 637
constexpr int   kNumClasses          = 10;

/* ----- Utterance capture ----- */
constexpr int   kMaxUtteranceMs      = 1500;
constexpr int   kMaxUtteranceSamples = (kSampleRateHz * kMaxUtteranceMs) / 1000; // 24000
constexpr int   kMaxUtteranceFrames  =
        (kMaxUtteranceSamples - kFrameLength) / kFrameShift + 1;                 // 148
constexpr int   kPreRollHops         = 15;                                       // 150 ms pre-roll
constexpr int   kMinSpeechMs         = 120;
constexpr int   kMinSpeechHops       = kMinSpeechMs / kFrameShiftMs;

/* ----- VAD tuning ----- */
constexpr int   kVadHopSamples       = kFrameShift;          // analyze in 10 ms hops
constexpr int   kVadAttackHops       = 3;                    // 30 ms to declare speech
constexpr int   kVadHangoverHops     = 30;                   // 300 ms trailing silence
constexpr float kVadEnergyRatio      = 3.0f;                 // energy over noise floor
constexpr float kVadEnergyAbsMin     = 40.0f;                // absolute RMS floor (int16)
constexpr float kVadZcrSpeechMin     = 0.02f;
constexpr float kVadZcrSpeechMax     = 0.45f;
constexpr float kNoiseFloorAlpha     = 0.02f;                // slow EMA (silence)
constexpr float kNoiseFloorAlphaFast = 0.10f;                // faster downward tracking
constexpr float kNoiseFloorInit      = 60.0f;

/* ----- Noise gate ----- */
constexpr float kNoiseGateRatio      = 1.5f;                 // gate below floor * ratio
constexpr float kNoiseGateAtten      = 0.10f;                // soft attenuation factor

/* ----- Ring buffer ----- */
constexpr int   kRingBufferSamples   = 8192;                 // ~512 ms of audio

/* ----- I2S / DMA ----- */
constexpr int   kI2sDmaFrameNum      = 256;
constexpr int   kI2sDmaDescNum       = 6;
constexpr int   kI2sReadChunk        = 256;                  // samples per DMA read
constexpr gpio_num_t kPinI2sBclk     = GPIO_NUM_4;
constexpr gpio_num_t kPinI2sWs       = GPIO_NUM_5;
constexpr gpio_num_t kPinI2sDin      = GPIO_NUM_6;

/* ----- Tensor arena ----- */
constexpr size_t kTensorArenaSize    = 160 * 1024;

/* ----- Decision thresholds ----- */
constexpr float kConfidenceThreshold = 0.60f;

/* ----- Pronunciation score weights (sum = 1.0) ----- */
constexpr float kWConfidence         = 0.45f;
constexpr float kWStability          = 0.15f;
constexpr float kWDuration           = 0.15f;
constexpr float kWEnergy             = 0.10f;
constexpr float kWConsistency        = 0.15f;

/* ----- Tasks ----- */
constexpr int   kCaptureTaskCore     = 0;
constexpr int   kProcessTaskCore     = 1;
constexpr int   kCaptureTaskPrio     = 10;
constexpr int   kProcessTaskPrio     = 8;
constexpr int   kCaptureTaskStack    = 4096;
constexpr int   kProcessTaskStack    = 16384;

/* ----- Status reporting ----- */
constexpr int64_t kStatusPeriodUs    = 1000000;              // 1 s

}  // namespace cfg

static const char* const kLabels[cfg::kNumClasses] = {
    "SILENCE",   // 0
    "UNKNOWN",   // 1
    "YES",       // 2
    "NO",        // 3
    "UP",        // 4
    "DOWN",      // 5
    "LEFT",      // 6
    "RIGHT",     // 7
    "STOP",      // 8
    "GO"         // 9
};

static constexpr int kLabelSilence = 0;
static constexpr int kLabelUnknown = 1;

namespace util {
inline float clampf(float v, float lo, float hi) {
    return (v < lo) ? lo : (v > hi) ? hi : v;
}

inline int clampi(int v, int lo, int hi) {
    return (v < lo) ? lo : (v > hi) ? hi : v;
}

inline float hzToMel(float hz) {
    return 2595.0f * log10f(1.0f + hz / 700.0f);
}

inline float melToHz(float mel) {
    return 700.0f * (powf(10.0f, mel / 2595.0f) - 1.0f);
}
}  // namespace util

#endif // CONFIG_H