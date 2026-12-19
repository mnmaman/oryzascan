# Rice Leaf Disease Detection and Classification System (OryzaScan)

A deep learning–based computer vision system built with **Python** and **TensorFlow/Keras** to detect and classify rice leaf diseases across 10 categories (9 diseases + healthy leaves). Developed as part of the **EEI6278 / EES5229 – Neural Networks and Fuzzy Logic** mini-project at The Open University of Sri Lanka.

---

## Project Overview

Rice is a staple crop in Sri Lanka, and early identification of leaf diseases is essential to minimize yield loss and improve crop management. This repository provides an end-to-end training, evaluation, and inference pipeline that takes a rice leaf image as input and predicts:

* The **disease category** (or `Healthy`)
* The model's **confidence score** (along with Top-3 predictions)

### Dataset Categories (10 Classes)

* Bacterial Leaf Blight
* Brown Spot
* Healthy
* Leaf Blast
* Leaf Scald
* Narrow Brown Spot
* Neck Blast
* Rice Hispa
* Sheath Blight
* Tungro

---

## Repository Structure

```text
.
├── rice_leaf_classifier.ipynb     # Main end-to-end Jupyter notebook
├── model/                         # Saved Keras models (generated after training)
│   ├── best_rice_leaf_cnn.keras
│   └── final_rice_leaf_cnn.keras
├── outputs/                       # Generated metrics, plots, and class labels
│   ├── class_names.json
│   ├── preprocessed_samples.png
│   ├── training_curves.png
│   ├── confusion_matrix.png
│   └── classification_report.txt
├── rice_leaf_dataset/             # Local dataset directory (ignored by Git)
└── README.md
```

---

## Key Features & Architecture

* **Data Auditing & Preprocessing:** Scans the dataset for corrupt/unreadable images, resizes all images to `128 × 128 × 3`, normalizes pixel values to `[0, 1]`, and applies one-hot encoding.
* **Stratified Data Splitting:** Splits data into **70% Training / 15% Validation / 15% Test** using `train_test_split(..., stratify=labels)` to preserve class balance and prevent data leakage.
* **On-the-Fly Data Augmentation:** `RandomFlip`, `RandomRotation`, `RandomZoom`, and `RandomContrast` built directly into the model graph.
* **Custom CNN Architecture:**
  * 4 convolutional blocks (`32 → 64 → 128 → 256` filters), each with `Conv2D → BatchNormalization → ReLU → Conv2D → BatchNormalization → ReLU → MaxPooling2D → Dropout`
  * `GlobalAveragePooling2D` to reduce parameters and overfitting
  * Classification head: `Dense(256, relu) → BatchNormalization → Dropout(0.4) → Dense(10, softmax)`
* **Training Optimization:** Adam optimizer (`lr=1e-3`), `categorical_crossentropy` loss, `EarlyStopping`, `ReduceLROnPlateau`, and `ModelCheckpoint`.
* **Comprehensive Evaluation:** Generates accuracy/loss curves, a held-out test set classification report (Precision, Recall, F1-score), and a confusion matrix.

---

## Setup & Installation (Anaconda)

1. **Clone the repository**

   ```bash
   git clone https://github.com/mnmaman/oryzascan.git
   cd oryzascan
   ```

2. **Create and activate the Conda environment**

   ```bash
   conda create -n oryzascan python=3.13 -y
   conda activate oryzascan
   ```

3. **Install dependencies**

   ```bash
   pip install tensorflow numpy matplotlib pillow scikit-learn jupyter
   ```

4. **Prepare the dataset** Extract the 10 class folders into `./rice_leaf_dataset/`:

   ```text
   rice_leaf_dataset/
   ├── Bacterial_Leaf_Blight/
   ├── Brown_Spot/
   └── ... (10 class folders total)
   ```

---

## Usage

1. Launch Jupyter Notebook inside the activated environment:

   ```bash
   jupyter notebook
   ```
2. Open the notebook and verify `DATA_DIR = Path("./rice_leaf_dataset")`.
3. Run all cells sequentially to:
   * Audit and split the dataset
   * Save sample preprocessed images to `./outputs/preprocessed_samples.png`
   * Train the CNN and save the best checkpoint to `./model/best_rice_leaf_cnn.keras`
   * Evaluate once on the untouched test set and export metrics to `./outputs/`

### Single-Image Inference

Use the `predict_leaf_disease()` helper in the final cell to classify new, unseen images:

```python
result = predict_leaf_disease("path/to/test_leaf.jpg")
print(result)
```

Example output:

```python
{
    "predicted_class": "Brown Spot",
    "confidence": 0.9421,
    "top_3": [
        ("Brown Spot", 0.9421),
        ("Narrow Brown Spot", 0.0384),
        ("Leaf Blast", 0.0112)
    ]
}
```

---

## Outputs & Evaluation

After training completes, check the `./outputs/` folder for:

* `training_curves.png` — Training vs. validation accuracy and loss per epoch
* `confusion_matrix.png` — Normalized/raw test set confusion matrix
* `classification_report.txt` — Per-class precision, recall, and F1-score

---

## Academic Integrity

This project was developed for **EEI6278 / EES5229** at The Open University of Sri Lanka. Please refer to the repository responsibly and ensure all reports and submissions are written in your own words.

---

## License

This project is released for educational and academic purposes.
