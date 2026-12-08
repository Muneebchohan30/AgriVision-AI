from fastapi import APIRouter, UploadFile, File, HTTPException
from backend.services.predictor import predict_disease

router = APIRouter()

@router.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image file.")

    try:
        image_bytes = await file.read()
        result = predict_disease(image_bytes)
        return result
    except Exception as error:
        raise HTTPException(status_code=400, detail=f"Prediction failed: {str(error)}")
