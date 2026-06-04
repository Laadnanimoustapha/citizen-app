# REMAKA-SGOP-1M

REMAKA is a character-level generative AI model designed to produce strong, human-readable passwords on demand. When integrated with the E-Citizen server, it receives an API request and returns a randomly generated password that follows a consistent, memorable pattern: **Adjective + Noun + Digits + Symbol** (e.g., `SpicySword3917^`).

---

## Problem Statement

Most auto-generated passwords are random strings of characters that are nearly impossible to remember (`x9#kL!2qZ`). Users tend to fall back on weak, predictable passwords (`password123`, `qwerty`). REMAKA solves this by generating passwords that are both **strong** and **easy to recall**, using an AI that has learned the structure of memorable passwords from a curated dataset.

---

## Model Overview

| Property         | Value                                      |
|------------------|--------------------------------------------|
| Model Type       | Character-level Recurrent Neural Network   |
| Architecture     | Stacked LSTM (2 layers) with Dropout       |
| Framework        | TensorFlow / Keras                         |
| Parameters       |  Total params: 1,647,209 (6.28 MB)
 Trainable params: | 549,069 (2.09 MB)
 Non-trainable params:| 0 (0.00 B)
 Optimizer params:| 1,098,140 (4.19 MB)|
| Model Size       | ~2.09 MB (weights) / ~6.28 MB (with optimizer state) |
| Output           | A single memorable password string         |

### Architecture

```
Input (15, 77)
    |
LSTM Layer 1 (256 units, return_sequences=True) -- 342,016 params
    |
Dropout (0.2)
    |
LSTM Layer 2 (128 units) -- 197,120 params
    |
Dropout (0.2)
    |
Dense (77 units, softmax) -- 9,933 params
    |
Output: next character prediction
```

The model reads 15 characters at a time and predicts the most likely next character. By chaining predictions together, it writes a full password character by character.

---

## Dataset

| Property       | Value                                         |
|----------------|-----------------------------------------------|
| Source          | Custom-generated dataset (E-Citizen project)       |
| File           | `combined_passwords.csv`                      |
| Total Records  | 206,984 rows                                  |
| Columns        | `id`, `password`, `label`                     |
| Label 1        | Memorable / strong password (used for training) |
| Label 0        | Weak / common password (filtered out)         |
| Preprocessing  | Filtered to label=1 only, concatenated into a single character sequence separated by spaces |

All passwords labeled `1` follow a consistent pattern: a capitalized adjective, a capitalized noun, a 3-4 digit number, and a special character. The model learns this pattern from the raw character sequence without any explicit rules.

---

## Training Details

| Parameter       | Value                          |
|-----------------|--------------------------------|
| Sequence Length | 15 characters                  |
| Step Size       | 3 (sliding window)             |
| Batch Size      | 256                            |
| Epochs          | 30                             |
| Optimizer       | Adam (default learning rate)   |
| Loss Function   | Categorical Cross-Entropy      |
| Training Time   | ~10-15 minutes (T4 GPU)        |

### Training Hardware

| Component | Specification                              |
|-----------|--------------------------------------------|
| CPU       | Intel Xeon @ 2.00 GHz (Google Colab)       |
| GPU       | NVIDIA Tesla T4 (Google Colab, free tier)   |
| RAM       | ~12.7 GB (Colab standard)                  |
| Platform  | Google Colaboratory                        |

---

## Performance

| Metric            | Value   |
|-------------------|---------|
| Final Training Loss | 1.2764 |

Since this is a generative model (not a classifier), traditional metrics like accuracy or precision do not apply. Quality is evaluated by inspecting the generated output for structural correctness:

| Criteria                        | Result |
|---------------------------------|--------|
| Follows Adjective+Noun pattern  | Yes    |
| Includes 3-4 digit number       | Yes    |
| Ends with a special character   | Yes    |
| Unique output per generation    | Yes    |

### Sample Output

```
Password 1 -> DeafCable8673=
Password 2 -> SpicySword3917^
Password 3 -> FranticCork9126=
Password 4 -> FaintCoach3843?
Password 5 -> FastNinja1091~
```

---

## How to Use

### Training (Google Colab)

1. Open Google Colab and create a new notebook.
2. Upload `combined_passwords.csv` to the Colab file panel.
3. Copy the contents of `BRAIN/generative_remaka-v2.py` into a code cell.
4. Run the cell. Training takes approximately 10-15 minutes on a T4 GPU.

### Generating Passwords

After training, call the generation function:

```python
generate_ai_password()
# Returns: "FaintCoach3843?"
```

### Saving the Model

```python
model.save('remaka_ai_model.keras')
```

### Loading the Model (for server integration)

```python
from tensorflow.keras.models import load_model
model = load_model('remaka_ai_model.keras')
```

---

## Project Structure

```
REMAKA/
    BRAIN/
        generative_remaka-v2.py     # Main training and generation script
    training-data/
        combined_passwords.csv      # Full dataset (206,984 rows)
    remaka.py                       # Initial prototype (classification, deprecated)
    README.md                       # This file
```

---

## Requirements

- Python 3.10+
- TensorFlow 2.x
- pandas
- numpy

---

## Limitations

- The model generates passwords character by character, which means it occasionally produces words that are not real English words (e.g., `FranticCork`). The structure is always correct, but the vocabulary is limited to patterns observed in the training data.
- Generation speed is relatively slow (~1-2 seconds per password) due to sequential character prediction. This is acceptable for single API requests but not suitable for bulk generation.
- The model does not guarantee uniqueness. While collisions are statistically unlikely given the randomness in sampling, two calls could theoretically produce the same password.
- Training requires a GPU for reasonable training times. CPU-only training takes approximately 30-45 minutes.

---

## Future Improvements

- Increase training data volume and vocabulary diversity.
- Experiment with GRU layers as a lighter alternative to LSTM.
- Add a validation split to monitor overfitting during training.
- Implement server-side caching to pre-generate a pool of passwords for faster API response times.
- Explore fine-tuning with user feedback to improve password quality over time.

---
## Author

E-Citizen Project -- LAADNANI
