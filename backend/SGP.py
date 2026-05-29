from tensorflow.keras.models import load_model # to load model (.keras)
import numpy as np 
import pickle # to load outher files (.pkl)
import os
import random

# we try to find the folder where this script is located
base_dir = os.path.dirname(os.path.abspath(__file__)) # to stor oure courrent location (the python/ folder)
brain_dir = os.path.join(base_dir, "REMAKA", "BRAIN") # TP GET WHER THE FILES ARE 

# if the server cannot find the folder, we use a simpler path from the root
if not os.path.exists(brain_dir):
    brain_dir = os.path.join("python", "REMAKA", "BRAIN")

# we load the model using the fixed path
model_path = os.path.join(brain_dir, "remaka_model.keras")
model = load_model(model_path)

with open(os.path.join(brain_dir, "char_to_num.pkl" ), "rb") as f : # take the path and open it and read it as binary
    char_to_num = pickle.load(f) # load the file 
with open(os.path.join(brain_dir, "num_to_char.pkl" ), "rb") as f : # take the path and open it and read it as binary
    num_to_char = pickle.load(f) # load the file 
with open(os.path.join(brain_dir, "good_data.pkl" ), "rb") as f : # take the path and open it and read it as binary
    good_data = pickle.load(f) # load the file 

seq_length = 15 # take 15 characters
chars_len = len(char_to_num) 

def predict_next_char(current_text, temperature= 0.5):
    x_pred = np.zeros((1, seq_length, chars_len)) # creat a three gride empty box

    for t, char in enumerate(current_text): #This loop goes through your current_text one letter at a time. t is the position of the letter (0, 1, 2, 3...), char is the actual letter itself (like 'a', 'b', 'c'...)
        if char in char_to_num:
            x_pred[0, t, char_to_num[char]] = 1

    prediction = model.predict(x_pred, verbose = 0)[0] # it loks at the 3d gride and predict the next character should be 

    prediction = np.log(prediction + 1e-8) / temperature # thos lines are telles the ai either br safe or creative
    exp_preds = np.exp(prediction)
    prediction = exp_preds / np.sum(exp_preds)

    next_index = np.random.choice(len(prediction), p = prediction)

    return num_to_char[next_index]

def generate_ai_password(length=20, temperature=0.4):
    current_text = random.choice(good_data)[:seq_length].ljust(seq_length)
    password  = ""
    for _ in range(length):
        next_char = predict_next_char(current_text, temperature)
        current_text = current_text[1:] + next_char

        if next_char != " ":
           password  += next_char
    return password