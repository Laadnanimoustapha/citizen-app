import os
import pickle
import random
from functools import lru_cache
from threading import Lock

import numpy as np
from tensorflow.keras.models import load_model

SEQ_LENGTH = 15
_predict_lock = Lock()


def _brain_dir():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(base_dir, "REMAKA", "BRAIN"),
        os.path.join(os.getcwd(), "backend", "REMAKA", "BRAIN"),
        os.path.join(os.getcwd(), "REMAKA", "BRAIN"),
    ]

    for candidate in candidates:
        if os.path.exists(candidate):
            return candidate

    raise FileNotFoundError("REMAKA model directory was not found.")


@lru_cache(maxsize=1)
def _load_brain():
    brain_dir = _brain_dir()
    model_path = os.path.join(brain_dir, "sgp_2.3_tolcad.keras")

    with open(os.path.join(brain_dir, "char_to_num.pkl"), "rb") as f:
        char_to_num = pickle.load(f)
    with open(os.path.join(brain_dir, "num_to_char.pkl"), "rb") as f:
        num_to_char = pickle.load(f)
    with open(os.path.join(brain_dir, "good_data.pkl"), "rb") as f:
        good_data = pickle.load(f)

    return {
        "model": load_model(model_path),
        "char_to_num": char_to_num,
        "num_to_char": num_to_char,
        "good_data": good_data,
        "chars_len": len(char_to_num),
    }


def predict_next_char(current_text, temperature=0.5):
    brain = _load_brain()
    x_pred = np.zeros((1, SEQ_LENGTH, brain["chars_len"]))

    for t, char in enumerate(current_text[:SEQ_LENGTH]):
        if char in brain["char_to_num"]:
            x_pred[0, t, brain["char_to_num"][char]] = 1

    with _predict_lock:
        prediction = brain["model"].predict(x_pred, verbose=0)[0]

    prediction = np.log(prediction + 1e-8) / temperature
    exp_preds = np.exp(prediction)
    prediction = exp_preds / np.sum(exp_preds)

    next_index = np.random.choice(len(prediction), p=prediction)
    return brain["num_to_char"][next_index]


def generate_ai_password(length=20, temperature=0.4):
    length = max(8, min(int(length), 64))
    temperature = max(0.1, min(float(temperature), 1.5))
    brain = _load_brain()

    current_text = random.choice(brain["good_data"])[:SEQ_LENGTH].ljust(SEQ_LENGTH)
    password = ""

    while len(password) < length:
        next_char = predict_next_char(current_text, temperature)
        current_text = current_text[1:] + next_char

        if next_char != " ":
            password += next_char

    return password[:length]
