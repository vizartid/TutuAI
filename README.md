<div align="center">

# 🎙️ TuturAI

**End-to-End AI-Powered English Speaking Assessment & Learning Platform**

*Menggabungkan Automatic Speech Recognition (ASR), Acoustic Feature Extraction (Wav2Vec2), dan Large Language Model (Gemma 4) untuk mengevaluasi kemampuan berbicara bahasa Inggris secara otomatis.*

<br>

[![Status](https://img.shields.io/badge/status-under%20development-yellow?style=flat-square)](https://github.com/Maventlabs/TuturAI)
[![License](https://img.shields.io/badge/license-Restricted%20%2F%20All%20Rights%20Reserved-red?style=flat-square)](./LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/Maventlabs/TuturAI?style=flat-square)](https://github.com/Maventlabs/TuturAI/commits/main)
[![Issues](https://img.shields.io/github/issues/Maventlabs/TuturAI?style=flat-square)](https://github.com/Maventlabs/TuturAI/issues)
[![Stars](https://img.shields.io/github/stars/Maventlabs/TuturAI?style=flat-square)](https://github.com/Maventlabs/TuturAI/stargazers)

<br>

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=flat-square&logo=pytorch&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![C++](https://img.shields.io/badge/C++-00599C?style=flat-square&logo=cplusplus&logoColor=white)
![HuggingFace](https://img.shields.io/badge/HuggingFace-FFD21E?style=flat-square&logo=huggingface&logoColor=black)

</div>

---

# ⚠️ Copyright Notice

> **IMPORTANT**
>
> Proyek ini dikembangkan sebagai karya inovasi untuk **Lomba Inovasi Digital Mahasiswa (LIDM)**.
>
> **DILARANG KERAS** menyalin, menduplikasi, mempublikasikan ulang, mendistribusikan, ataupun menggunakan sebagian maupun seluruh:
>
> - Source Code
> - AI Pipeline
> - Dataset
> - Model Configuration
> - Documentation
>
> tanpa izin tertulis dari tim pengembang.
>
> Penggunaan tanpa izin dianggap sebagai pelanggaran hak cipta dan plagiarisme akademik.

---

# 🏆 Project Overview

**TuturAI** merupakan platform AI untuk melakukan penilaian kemampuan berbicara bahasa Inggris secara otomatis.

Pipeline menggabungkan:

- 🎤 Automatic Speech Recognition
- 🔊 Acoustic Feature Analysis
- 🧠 Large Language Model
- 📊 Structured Scoring Engine

Hasil akhirnya berupa evaluasi yang objektif terhadap:

- Grammar
- Vocabulary
- Pronunciation
- Fluency
- Feedback

---

# 🏗 AI Pipeline Architecture

```text
                   Input Audio (.wav)
                           │
          ┌────────────────┴────────────────┐
          ▼                                 ▼
 ┌────────────────────┐         ┌────────────────────┐
 │   Qwen3-ASR-1.7B   │         │   Wav2Vec2-Base    │
 │ Speech Recognition │         │ Acoustic Features  │
 └──────────┬─────────┘         └──────────┬─────────┘
            │                              │
            ▼                              ▼
      Text Transcript             Audio Embeddings
            │                              │
            └──────────────┬───────────────┘
                           ▼
              Gemma 4 E4B Instruct (LLM)
                           │
                           ▼
              Structured JSON Assessment
```

---

## Pipeline Components

### 🎤 ASR Module

**Model**

```
Qwen/Qwen3-ASR-1.7B
```

Mengubah audio menjadi transkripsi teks dengan akurasi tinggi menggunakan zero-shot speech recognition.

---

### 🔊 Acoustic Engine

**Model**

```
facebook/wav2vec2-base
```

Mengekstraksi berbagai fitur audio seperti:

- Frame embeddings
- Signal statistics
- Pronunciation representation
- L2 Normalization

---

### 🧠 Linguistic Assessor

**Model**

```
unsloth/gemma-4-E4B-it-GGUF
```

Melakukan analisis:

- Grammar
- Vocabulary
- Fluency
- Feedback
- Structured Scoring (0–100)

---

# 📂 Project Structure

```text
TuturAI/
│
├── ai-cloud/          # AI inference & cloud service
├── apps/              # Frontend applications
├── assets/            # Audio & graphical assets
├── datasets/          # Evaluation datasets
├── docs/              # Documentation
├── infrastructure/    # Docker & deployment
├── models/            # Local models (ignored)
├── modules/
│   ├── asr_engine.py
│   ├── acoustic_engine.py
│   └── linguistic_engine.py
├── research/          # Jupyter notebooks
├── shared/            # Shared utilities
├── tests/
├── .gitignore
└── README.md
```

---

# 🛠 Tech Stack

| Layer | Technology |
|--------|------------|
| Speech Recognition | Qwen3-ASR-1.7B |
| Acoustic Processing | Wav2Vec2, Librosa, Torchaudio |
| LLM | Gemma 4 E4B (GGUF) |
| Runtime | llama-cpp-python |
| Backend | Python 3.10+, FastAPI |
| AI Framework | PyTorch |
| Frontend | TypeScript |
| Hardware | C++ |

---

# 🚀 Local Installation

## Requirements

- Python ≥ 3.10
- NVIDIA GPU (Recommended)
- CUDA 12+
- C++ Build Tools

---

## Clone Repository

```bash
git clone https://github.com/Maventlabs/TuturAI.git

cd TuturAI
```

---

## Download Gemma Model

```python
from huggingface_hub import hf_hub_download

hf_hub_download(
    repo_id="unsloth/gemma-4-E4B-it-GGUF",
    filename="gemma-4-E4B-it-Q4_0.gguf",
    local_dir="./models"
)
```

---

## Run Pipeline

### Speech Recognition

```bash
python modules/asr_engine.py
```

### Acoustic Analysis

```bash
python modules/acoustic_engine.py
```

### Linguistic Assessment

```bash
python modules/linguistic_engine.py
```

---

# 📊 Example Output

```json
{
  "grammar_score": 82,
  "vocabulary_score": 75,
  "grammar_errors": [
    {
      "original": "i am study English since two years",
      "correction": "I have been studying English for two years",
      "explanation": "Use Present Perfect Continuous."
    }
  ],
  "vocabulary_analysis": {
    "level": "Adequate",
    "repeated_words": [
      "want",
      "important"
    ],
    "suggested_vocabulary": [
      "aspire",
      "crucial",
      "interact"
    ]
  },
  "grammar_feedback": "Grammar is generally understandable, but tense usage needs improvement.",
  "vocabulary_feedback": "Vocabulary is adequate. Consider using more varied expressions."
}
```

---

# 📈 Assessment Criteria

TuturAI mengevaluasi beberapa aspek utama:

| Category | Description |
|-----------|-------------|
| Grammar | Tata bahasa |
| Vocabulary | Variasi kosakata |
| Pronunciation | Kejelasan pelafalan |
| Fluency | Kelancaran berbicara |
| Feedback | Saran perbaikan |

---

# ⚖ License

Copyright © Maventlabs / Tim TuturAI

**All Rights Reserved**

Repository ini bersifat **Restricted License**.

Penggunaan untuk:

- penelitian,
- publikasi,
- kompetisi,
- maupun komersialisasi

memerlukan izin tertulis dari tim pengembang.