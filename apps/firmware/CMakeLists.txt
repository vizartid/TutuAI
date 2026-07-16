idf_component_register(
    SRCS 
        "main.cpp"
        "dsp_processor.cpp"
        "vad.cpp"
        "utterance_buffer.cpp"
        "inference_engine.cpp"
    INCLUDE_DIRS "."
    REQUIRES esp-tflite-micro driver esp_timer
)