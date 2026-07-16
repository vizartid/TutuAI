#include "scorer.h"
#include <algorithm>
#include <cmath>

PronunciationScorer::Score PronunciationScorer::evaluate(
    float topProb, float secondProb,
    const float mfcc[][cfg::kNumMfcc], int frames,
    float durationMs, float speechRms,
    float noiseFloorRms) 
{
    Score s{};

    const float margin = util::clampf(topProb - secondProb, 0.0f, 1.0f);
    s.confidence = util::clampf(0.7f * topProb + 0.3f * margin, 0.0f, 1.0f);

    s.stability = computeStability(mfcc, frames);
    s.duration = durationFitness(durationMs);

    const float snrDb = 20.0f * log10f(std::max(speechRms, 1.0f) / std::max(noiseFloorRms, 1.0f));
    s.energy = util::clampf((snrDb - 5.0f) / 25.0f, 0.0f, 1.0f);

    s.consistency = computeConsistency(mfcc, frames);

    const float qw = cfg::kWStability + cfg::kWDuration + cfg::kWEnergy + cfg::kWConsistency;
    s.speechQuality = (cfg::kWStability   * s.stability +
                       cfg::kWDuration    * s.duration +
                       cfg::kWEnergy      * s.energy +
                       cfg::kWConsistency * s.consistency) / qw;

    s.pronunciation = 100.0f * util::clampf(
        cfg::kWConfidence  * s.confidence +
        cfg::kWStability   * s.stability +
        cfg::kWDuration    * s.duration +
        cfg::kWEnergy      * s.energy +
        cfg::kWConsistency * s.consistency, 0.0f, 1.0f);
    return s;
}

float PronunciationScorer::computeStability(const float mfcc[][cfg::kNumMfcc], int frames) {
    if (frames < 3) return 0.3f;
    float simSum = 0.0f;
    int   simCnt = 0;
    for (int f = 1; f < frames; ++f) {
        float dot = 0.0f, na = 0.0f, nb = 0.0f;
        for (int c = 1; c < cfg::kNumMfcc; ++c) {
            dot += mfcc[f][c] * mfcc[f - 1][c];
            na  += mfcc[f][c] * mfcc[f][c];
            nb  += mfcc[f - 1][c] * mfcc[f - 1][c];
        }
        const float denom = sqrtf(na * nb) + 1e-6f;
        simSum += dot / denom;
        ++simCnt;
    }
    const float meanSim = simSum / static_cast<float>(simCnt);
    return util::clampf(0.5f * (meanSim + 1.0f), 0.0f, 1.0f);
}

float PronunciationScorer::durationFitness(float durationMs) {
    constexpr float kLo = 250.0f, kHi = 900.0f, kSigma = 180.0f;
    if (durationMs >= kLo && durationMs <= kHi) return 1.0f;
    const float d = (durationMs < kLo) ? (kLo - durationMs) : (durationMs - kHi);
    return expf(-(d * d) / (2.0f * kSigma * kSigma));
}

float PronunciationScorer::computeConsistency(const float mfcc[][cfg::kNumMfcc], int frames) {
    if (frames < 3) return 0.3f;
    float deltas[cfg::kMaxUtteranceFrames];
    const int n = std::min(frames - 1, cfg::kMaxUtteranceFrames);
    float mean = 0.0f;
    for (int f = 0; f < n; ++f) {
        float acc = 0.0f;
        for (int c = 1; c < cfg::kNumMfcc; ++c) {
            const float d = mfcc[f + 1][c] - mfcc[f][c];
            acc += d * d;
        }
        deltas[f] = sqrtf(acc);
        mean += deltas[f];
    }
    mean /= n;
    float var = 0.0f;
    for (int f = 0; f < n; ++f) {
        const float d = deltas[f] - mean;
        var += d * d;
    }
    var /= n;
    const float cv = sqrtf(var) / (mean + 1e-6f);
    return util::clampf(1.0f - 0.8f * cv, 0.0f, 1.0f);
}