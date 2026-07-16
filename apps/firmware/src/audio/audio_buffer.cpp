#include "audio_buffer.h"
#include <algorithm>

void AudioRingBuffer::init() {
    head_ = 0;
    tail_ = 0;
    count_ = 0;
    overruns_ = 0;
    memset(buffer_, 0, sizeof(buffer_));
}

void AudioRingBuffer::write(const int16_t* samples, int n) {
    portENTER_CRITICAL(&lock_);
    for (int i = 0; i < n; ++i) {
        buffer_[head_] = samples[i];
        head_ = (head_ + 1) % cfg::kRingBufferSamples;
        if (count_ < cfg::kRingBufferSamples) {
            ++count_;
        } else {
            tail_ = (tail_ + 1) % cfg::kRingBufferSamples;
            ++overruns_;
        }
    }
    portEXIT_CRITICAL(&lock_);
}

bool AudioRingBuffer::read(int16_t* out, int n) {
    bool ok = false;
    portENTER_CRITICAL(&lock_);
    if (count_ >= n) {
        for (int i = 0; i < n; ++i) {
            out[i] = buffer_[tail_];
            tail_ = (tail_ + 1) % cfg::kRingBufferSamples;
        }
        count_ -= n;
        ok = true;
    }
    portEXIT_CRITICAL(&lock_);
    return ok;
}

int AudioRingBuffer::available() {
    portENTER_CRITICAL(&lock_);
    int c = count_;
    portEXIT_CRITICAL(&lock_);
    return c;
}

uint32_t AudioRingBuffer::overruns() {
    portENTER_CRITICAL(&lock_);
    uint32_t o = overruns_;
    portEXIT_CRITICAL(&lock_);
    return o;
}

void UtteranceBuffer::init() {
    length_       = 0;
    preRollHead_  = 0;
    preRollCount_ = 0;
    sumSq_        = 0.0;
    capturing_    = false;
}

void UtteranceBuffer::feedPreRoll(const int16_t* hop, int n) {
    memcpy(&preRoll_[preRollHead_ * cfg::kVadHopSamples], hop, n * sizeof(int16_t));
    preRollHead_ = (preRollHead_ + 1) % cfg::kPreRollHops;
    if (preRollCount_ < cfg::kPreRollHops) ++preRollCount_;
}

void UtteranceBuffer::beginCapture() {
    length_    = 0;
    sumSq_     = 0.0;
    capturing_ = true;

    int idx = (preRollHead_ - preRollCount_ + cfg::kPreRollHops) % cfg::kPreRollHops;
    for (int h = 0; h < preRollCount_; ++h) {
        appendRaw(&preRoll_[idx * cfg::kVadHopSamples], cfg::kVadHopSamples);
        idx = (idx + 1) % cfg::kPreRollHops;
    }
}

bool UtteranceBuffer::append(const int16_t* hop, int n) {
    if (!capturing_) return true;
    appendRaw(hop, n);
    return length_ < cfg::kMaxUtteranceSamples;
}

void UtteranceBuffer::endCapture() { capturing_ = false; }

const int16_t* UtteranceBuffer::samples() const { return samples_; }
int            UtteranceBuffer::length()  const { return length_; }

float UtteranceBuffer::rms() const {
    if (length_ == 0) return 0.0f;
    return sqrtf(static_cast<float>(sumSq_ / static_cast<double>(length_)));
}

float UtteranceBuffer::durationMs() const {
    return 1000.0f * static_cast<float>(length_) / static_cast<float>(cfg::kSampleRateHz);
}

void UtteranceBuffer::appendRaw(const int16_t* src, int n) {
    const int room = cfg::kMaxUtteranceSamples - length_;
    const int take = std::min(n, room);
    if (take <= 0) return;
    memcpy(&samples_[length_], src, take * sizeof(int16_t));
    for (int i = 0; i < take; ++i) {
        const double s = static_cast<double>(src[i]);
        sumSq_ += s * s;
    }
    length_ += take;
}