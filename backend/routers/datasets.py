from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from sqlalchemy.orm import Session
import shutil
import os
import uuid

from database import get_db
from models.dataset import Dataset
from schemas.dataset import DatasetResponse
from services.data_parser import parse_dataset

router = APIRouter(
    prefix="/datasets",
    tags=["datasets"]
)

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=DatasetResponse, status_code=status.HTTP_201_CREATED)
async def upload_dataset(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")
    
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ['.csv', '.xls', '.xlsx']:
        raise HTTPException(status_code=400, detail="Only CSV and Excel files are supported")

    # Generate a unique filename to prevent collisions
    unique_filename = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    # Save the file to disk
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    file_size_bytes = os.path.getsize(file_path)

    # Parse the dataset
    try:
        row_count, column_count, schema_info = parse_dataset(file_path)
    except Exception as e:
        os.remove(file_path) # Cleanup on failure
        raise HTTPException(status_code=400, detail=f"Failed to parse dataset: {str(e)}")

    # Save metadata to DB
    db_dataset = Dataset(
        filename=unique_filename,
        original_filename=file.filename,
        file_path=file_path,
        file_size_bytes=file_size_bytes,
        row_count=row_count,
        column_count=column_count,
        schema_info=schema_info
    )
    
    db.add(db_dataset)
    db.commit()
    db.refresh(db_dataset)

    return db_dataset

@router.get("/", response_model=list[DatasetResponse])
def get_datasets(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    datasets = db.query(Dataset).offset(skip).limit(limit).all()
    return datasets
