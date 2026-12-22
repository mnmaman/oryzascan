import os

# Suppress TensorFlow / oneDNN C++ startup logs before importing TensorFlow
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

import io
import json
from pathlib import Path

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError
import tensorflow as tf

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "model" / "best_rice_leaf_cnn.keras"
LABELS_PATH = BASE_DIR / "outputs" / "class_names.json"
IMG_HEIGHT, IMG_WIDTH = 128, 128

app = FastAPI(title="OryzaScan Local API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

model = tf.keras.models.load_model(MODEL_PATH)
class_names = json.loads(LABELS_PATH.read_text(encoding="utf-8"))


@app.get("/health")
def health():
    return {"status": "ok", "classes": len(class_names)}


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image file.")

    raw_bytes = await file.read()
    try:
        image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="Could not decode image.")

    resized = image.resize((IMG_WIDTH, IMG_HEIGHT))
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    batch = np.expand_dims(arr, axis=0)

    probs = model.predict(batch, verbose=0)[0]
    ranked_idx = np.argsort(probs)[::-1]
    top_idx = int(ranked_idx[0])

    return {
        "predicted_class": class_names[top_idx],
        "confidence": float(probs[top_idx]),
        "top_3": [
            {
                "class_name": class_names[int(i)],
                "confidence": float(probs[int(i)]),
            }
            for i in ranked_idx[:3]
        ],
    }