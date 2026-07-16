#ifndef VAD_H
#define VAD_H

#include <cstdint>
#include "config.h"

class VoiceActivityDetector {
public:
    enum class Event : uint8_t {
        kNone,
        kSpeechStart,
        kSpeechContinue,
        kSpeechEnd
    };

    struct HopMetrics {
        float rms;
        float zcr;
        float noiseFloor;
        bool  active;
    };

    void init();
    Event processHop(const int16_t* hop, int n, HopMetrics* out);
    void forceEnd();
    bool  inSpeech()   const;
    float noiseFloor() const;
    int   speechHops() const;

private:
    float noiseFloor_    = cfg::kNoiseFloorInit;
    bool  inSpeech_      = false;
    int   attackCount_   = 0;
    int   hangoverCount_ = 0;
    int   speechHops_    = 0;
};

class NoiseGate {
public:
    void apply(int16_t* hop, int n, float hopRms, float noiseFloor) const;
};

#endif // VAD_H