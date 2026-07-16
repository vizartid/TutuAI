#include "dsp_math.h"
#include <algorithm>

void Fft512::init() {
    int bits = 0;
    for (int t = kSize; t > 1; t >>= 1) ++bits;
    for (int i = 0; i < kSize; ++i) {
        int rev = 0;
        for (int b = 0; b < bits; ++b) {
            if (i & (1 << b)) rev |= 1 << (bits - 1 - b);
        }
        bitRev_[i] = static_cast<uint16_t>(rev);
    }
    for (int k = 0; k < kSize / 2; ++k) {
        const float angle = -2.0f * static_cast<float>(M_PI) * static_cast<float>(k) / static_cast<float>(kSize);
        twCos_[k] = cosf(angle);
        twSin_[k] = sinf(angle);
    }
}

void Fft512::powerSpectrum(const float* in, int inLen, float* power) {
    for (int i = 0; i < kSize; ++i) {
        const int src = bitRev_[i];
        re_[i] = (src < inLen) ? in[src] : 0.0f;
        im_[i] = 0.0f;
    }

    for (int len = 2; len <= kSize; len <<= 1) {
        const int half = len >> 1;
        const int step = kSize / len;
        for (int base = 0; base < kSize; base += len) {
            int tw = 0;
            for (int j = 0; j < half; ++j) {
                const float wr = twCos_[tw];
                const float wi = twSin_[tw];
                tw += step;

                const int a = base + j;
                const int b = a + half;

                const float tr = re_[b] * wr - im_[b] * wi;
                const float ti = re_[b] * wi + im_[b] * wr;

                re_[b] = re_[a] - tr;
                im_[b] = im_[a] - ti;
                re_[a] += tr;
                im_[a] += ti;
            }
        }
    }

    for (int k = 0; k < kBins; ++k) {
        power[k] = re_[k] * re_[k] + im_[k] * im_[k];
    }
}

void MelFilterBank::init() {
    const float melLow  = util::hzToMel(cfg::kMelLowFreqHz);
    const float melHigh = util::hzToMel(cfg::kMelHighFreqHz);
    const float melStep = (melHigh - melLow) / (cfg::kNumMelFilters + 1);

    float edgeBin[cfg::kNumMelFilters + 2];
    for (int m = 0; m < cfg::kNumMelFilters + 2; ++m) {
        const float hz = util::melToHz(melLow + melStep * m);
        edgeBin[m] = hz * static_cast<float>(cfg::kFftSize) / static_cast<float>(cfg::kSampleRateHz);
    }

    int pool = 0;
    for (int m = 0; m < cfg::kNumMelFilters; ++m) {
        const float left   = edgeBin[m];
        const float center = edgeBin[m + 1];
        const float right  = edgeBin[m + 2];

        const int binStart = util::clampi(static_cast<int>(ceilf(left)),  0, cfg::kFftBins - 1);
        const int binEnd   = util::clampi(static_cast<int>(floorf(right)), 0, cfg::kFftBins - 1);

        filterStart_[m]  = binStart;
        filterOffset_[m] = pool;

        int len = 0;
        for (int k = binStart; k <= binEnd && pool < kPoolCapacity; ++k) {
            const float fk = static_cast<float>(k);
            float w = 0.0f;
            if (fk <= center && center > left) {
                w = (fk - left) / (center - left);
            } else if (fk > center && right > center) {
                w = (right - fk) / (right - center);
            }
            weightPool_[pool++] = util::clampf(w, 0.0f, 1.0f);
            ++len;
        }
        filterLen_[m] = len;
    }
}

void MelFilterBank::apply(const float* power, float* melEnergy) const {
    for (int m = 0; m < cfg::kNumMelFilters; ++m) {
        const int start = filterStart_[m];
        const int len   = filterLen_[m];
        const float* w  = &weightPool_[filterOffset_[m]];
        float acc = 0.0f;
        for (int i = 0; i < len; ++i) {
            acc += power[start + i] * w[i];
        }
        melEnergy[m] = acc;
    }
}

void DctII::init() {
    const float n = static_cast<float>(cfg::kNumMelFilters);
    const float scale0 = sqrtf(1.0f / n);
    const float scale  = sqrtf(2.0f / n);
    for (int c = 0; c < cfg::kNumMfcc; ++c) {
        const float s = (c == 0) ? scale0 : scale;
        for (int m = 0; m < cfg::kNumMelFilters; ++m) {
            matrix_[c][m] = s * cosf(static_cast<float>(M_PI) * c * (m + 0.5f) / n);
        }
    }
}

void DctII::apply(const float* logMel, float* mfcc) const {
    for (int c = 0; c < cfg::kNumMfcc; ++c) {
        float acc = 0.0f;
        const float* row = matrix_[c];
        for (int m = 0; m < cfg::kNumMelFilters; ++m) {
            acc += row[m] * logMel[m];
        }
        mfcc[c] = acc;
    }
}

void MfccExtractor::init() {
    fft_.init();
    mel_.init();
    dct_.init();
    for (int i = 0; i < cfg::kFrameLength; ++i) {
        window_[i] = 0.54f - 0.46f * cosf(2.0f * static_cast<float>(M_PI) * i / (cfg::kFrameLength - 1));
    }
}

int MfccExtractor::extract(const int16_t* samples, int n, float outMfcc[][cfg::kNumMfcc], int maxFrames) {
    if (n < cfg::kFrameLength) return 0;

    const int numFrames = std::min((n - cfg::kFrameLength) / cfg::kFrameShift + 1, maxFrames);

    for (int f = 0; f < numFrames; ++f) {
        const int offset = f * cfg::kFrameShift;

        for (int i = 0; i < cfg::kFrameLength; ++i) {
            const int idx = offset + i;
            const float cur  = static_cast<float>(samples[idx]);
            const float prev = (idx > 0) ? static_cast<float>(samples[idx - 1]) : cur;
            frame_[i] = (cur - cfg::kPreEmphasis * prev) * window_[i];
        }

        fft_.powerSpectrum(frame_, cfg::kFrameLength, power_);
        mel_.apply(power_, melEnergy_);
        for (int m = 0; m < cfg::kNumMelFilters; ++m) {
            logMel_[m] = logf(melEnergy_[m] + cfg::kLogFloor);
        }
        dct_.apply(logMel_, outMfcc[f]);
    }
    return numFrames;
}

void MfccExtractor::normalize(float mfcc[][cfg::kNumMfcc], int frames) {
    if (frames <= 0) return;
    for (int c = 0; c < cfg::kNumMfcc; ++c) {
        float mean = 0.0f;
        for (int f = 0; f < frames; ++f) mean += mfcc[f][c];
        mean /= frames;

        float var = 0.0f;
        for (int f = 0; f < frames; ++f) {
            const float d = mfcc[f][c] - mean;
            var += d * d;
        }
        var /= frames;
        const float invStd = 1.0f / sqrtf(var + 1e-6f);

        for (int f = 0; f < frames; ++f) {
            mfcc[f][c] = (mfcc[f][c] - mean) * invStd;
        }
    }
}