#ifndef SCORER_H
#define SCORER_H

#include <cstdint>
#include "config.h"

class PronunciationScorer {
public:
    struct Score {
        float confidence;
        float stability;
        float duration;
        float energy;
        float consistency;
        float speechQuality;
        float pronunciation;
    };

    static Score evaluate(float topProb, float secondProb,
                          const float mfcc[][cfg::kNumMfcc], int frames,
                          float durationMs, float speechRms,
                          float noiseFloorRms);

private:
    static float computeStability(const float mfcc[][cfg::kNumMfcc], int frames);
    static float durationFitness(float durationMs);
    static float computeConsistency(const float mfcc[][cfg::kNumMfcc], int frames);
};

#endif // SCORER_H