#ifndef DSP_MATH_H
#define DSP_MATH_H

#include <cstdint>
#include <cmath>
#include "config.h"

class Fft512 {
public:
    static constexpr int kSize = cfg::kFftSize;
    static constexpr int kBins = cfg::kFftBins;

    void init();
    void powerSpectrum(const float* in, int inLen, float* power);

private:
    float    re_[kSize];
    float    im_[kSize];
    float    twCos_[kSize / 2];
    float    twSin_[kSize / 2];
    uint16_t bitRev_[kSize];
};

class MelFilterBank {
public:
    void init();
    void apply(const float* power, float* melEnergy) const;

private:
    static constexpr int kPoolCapacity = 2 * cfg::kFftBins + cfg::kNumMelFilters;
    float weightPool_[kPoolCapacity];
    int   filterStart_[cfg::kNumMelFilters];
    int   filterOffset_[cfg::kNumMelFilters];
    int   filterLen_[cfg::kNumMelFilters];
};

class DctII {
public:
    void init();
    void apply(const float* logMel, float* mfcc) const;

private:
    float matrix_[cfg::kNumMfcc][cfg::kNumMelFilters];
};

class MfccExtractor {
public:
    void init();
    int extract(const int16_t* samples, int n, float outMfcc[][cfg::kNumMfcc], int maxFrames);
    static void normalize(float mfcc[][cfg::kNumMfcc], int frames);

private:
    Fft512        fft_;
    MelFilterBank mel_;
    DctII         dct_;
    float         window_[cfg::kFrameLength];
    float         frame_[cfg::kFrameLength];
    float         power_[cfg::kFftBins];
    float         melEnergy_[cfg::kNumMelFilters];
    float         logMel_[cfg::kNumMelFilters];
};

#endif // DSP_MATH_H