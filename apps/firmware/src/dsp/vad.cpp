#include "vad.h"
#include <algorithm>
#include <cmath>

void VoiceActivityDetector::init() {
    noiseFloor_    = cfg::kNoiseFloorInit;
    inSpeech_      = false;
    attackCount_   = 0;
    hangoverCount_ = 0;
    speechHops_    = 0;
}

VoiceActivityDetector::Event VoiceActivityDetector::processHop(const int16_t* hop, int n, HopMetrics* out) {
    float sumSq = 0.0f;
    for (int i = 0; i < n; ++i) {
        const float s = static_cast<float>(hop[i]);
        sumSq += s * s;
    }
    const float rms = sqrtf(sumSq / static_cast<float>(n));

    int crossings = 0;
    for (int i = 1; i < n; ++i) {
        if ((hop[i] >= 0 && hop[i - 1] < 0) || (hop[i] < 0 && hop[i - 1] >= 0)) {
            ++crossings;
        }
    }
    const float zcr = static_cast<float>(crossings) / static_cast<float>(n);

    const float energyThreshold = std::max(noiseFloor_ * cfg::kVadEnergyRatio, cfg::kVadEnergyAbsMin);
    const bool energyActive = rms > energyThreshold;
    const bool zcrPlausible = zcr >= cfg::kVadZcrSpeechMin && zcr <= cfg::kVadZcrSpeechMax;
    const bool hopActive = (energyActive && zcrPlausible) || (rms > energyThreshold * 2.5f);

    if (!inSpeech_ && !hopActive) {
        const float alpha = (rms < noiseFloor_) ? cfg::kNoiseFloorAlphaFast : cfg::kNoiseFloorAlpha;
        noiseFloor_ += alpha * (rms - noiseFloor_);
        noiseFloor_ = std::max(noiseFloor_, 1.0f);
    }

    if (out != nullptr) {
        out->rms        = rms;
        out->zcr        = zcr;
        out->noiseFloor = noiseFloor_;
        out->active     = hopActive;
    }

    Event evt = Event::kNone;
    if (!inSpeech_) {
        if (hopActive) {
            if (++attackCount_ >= cfg::kVadAttackHops) {
                inSpeech_      = true;
                attackCount_   = 0;
                hangoverCount_ = 0;
                speechHops_    = 1;
                evt = Event::kSpeechStart;
            }
        } else {
            attackCount_ = 0;
        }
    } else {
        ++speechHops_;
        if (hopActive) {
            hangoverCount_ = 0;
            evt = Event::kSpeechContinue;
        } else {
            if (++hangoverCount_ >= cfg::kVadHangoverHops) {
                inSpeech_      = false;
                hangoverCount_ = 0;
                evt = Event::kSpeechEnd;
            } else {
                evt = Event::kSpeechContinue;
            }
        }
    }
    return evt;
}

void VoiceActivityDetector::forceEnd() {
    inSpeech_      = false;
    attackCount_   = 0;
    hangoverCount_ = 0;
}

bool  VoiceActivityDetector::inSpeech()   const { return inSpeech_; }
float VoiceActivityDetector::noiseFloor() const { return noiseFloor_; }
int   VoiceActivityDetector::speechHops() const { return speechHops_; }

void NoiseGate::apply(int16_t* hop, int n, float hopRms, float noiseFloor) const {
    const float threshold = noiseFloor * cfg::kNoiseGateRatio;
    if (hopRms >= threshold) return;
    for (int i = 0; i < n; ++i) {
        hop[i] = static_cast<int16_t>(static_cast<float>(hop[i]) * cfg::kNoiseGateAtten);
    }
}