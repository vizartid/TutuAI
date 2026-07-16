#ifndef AUDIO_BUFFER_H
#define AUDIO_BUFFER_H

#include <cstdint>
#include <cstring>
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "config.h"

class AudioRingBuffer {
public:
    void init();
    void write(const int16_t* samples, int n);
    bool read(int16_t* out, int n);
    int available();
    uint32_t overruns();

private:
    int16_t   buffer_[cfg::kRingBufferSamples];
    int       head_     = 0;
    int       tail_     = 0;
    int       count_    = 0;
    uint32_t  overruns_ = 0;
    portMUX_TYPE lock_  = portMUX_INITIALIZER_UNLOCKED;
};

class UtteranceBuffer {
public:
    void init();
    void feedPreRoll(const int16_t* hop, int n);
    void beginCapture();
    bool append(const int16_t* hop, int n);
    void endCapture();
    const int16_t* samples() const;
    int            length()  const;
    float rms() const;
    float durationMs() const;

private:
    void appendRaw(const int16_t* src, int n);

    int16_t samples_[cfg::kMaxUtteranceSamples];
    int16_t preRoll_[cfg::kPreRollHops * cfg::kVadHopSamples];
    int     length_       = 0;
    int     preRollHead_  = 0;
    int     preRollCount_ = 0;
    double  sumSq_        = 0.0;
    bool    capturing_    = false;
};

#endif // AUDIO_BUFFER_H