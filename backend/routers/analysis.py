from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.dataset import Dataset
from services.ai_analyst import generate_dataset_insights
from pydantic import BaseModel

router = APIRouter(
    prefix="/analysis",
    tags=["analysis"]
)

class AnalysisResponse(BaseModel):
    dataset_id: int
    analysis_markdown: str

@router.post("/{dataset_id}/generate", response_model=AnalysisResponse)
async def generate_analysis(dataset_id: int, db: Session = Depends(get_db)):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    if not dataset.schema_info:
        raise HTTPException(status_code=400, detail="Dataset schema is missing")

    analysis_md = await generate_dataset_insights(dataset.file_path, dataset.schema_info)
    
    return AnalysisResponse(
        dataset_id=dataset.id,
        analysis_markdown=analysis_md
    )
