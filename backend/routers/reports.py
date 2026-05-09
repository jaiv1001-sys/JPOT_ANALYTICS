from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.dataset import Dataset
from services.ai_analyst import generate_dataset_insights
from pydantic import BaseModel
import json

router = APIRouter(
    prefix="/reports",
    tags=["reports"]
)

class ReportResponse(BaseModel):
    dataset_id: int
    report: dict

@router.get("/{dataset_id}/json", response_model=ReportResponse)
async def generate_json_report(dataset_id: int, db: Session = Depends(get_db)):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    if not dataset.schema_info:
        raise HTTPException(status_code=400, detail="Dataset schema is missing")

    # For the MVP, the report is an AI-generated analysis embedded in JSON
    # with the schema and basic stats.
    
    analysis_md = await generate_dataset_insights(dataset.file_path, dataset.schema_info)
    
    report_data = {
        "dataset_name": dataset.original_filename,
        "rows": dataset.row_count,
        "columns": dataset.column_count,
        "schema": dataset.schema_info,
        "ai_executive_summary": analysis_md
    }
    
    return ReportResponse(
        dataset_id=dataset.id,
        report=report_data
    )
