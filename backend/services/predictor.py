import numpy as np
import tensorflow as tf
from PIL import Image
from io import BytesIO

from backend.services.class_names import CLASS_NAMES

MODEL_PATH = "models/agrivision_cnn.keras"

model = tf.keras.models.load_model(MODEL_PATH)

def predict_disease(image_bytes):
    image = Image.open(BytesIO(image_bytes)).convert("RGB")
    image = image.resize((224, 224))

    image_array = np.array(image, dtype=np.float32)
    image_array = image_array / 255.0
    image_array = np.expand_dims(image_array, axis=0)

    predictions = model.predict(image_array, verbose=0)

    class_index = int(np.argmax(predictions[0]))
    confidence = float(predictions[0][class_index]) * 100

    return {
        "disease": CLASS_NAMES[class_index],
        "confidence": round(confidence, 2)
    }
