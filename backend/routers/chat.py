from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.dataset import Dataset
from services.chat_agent import chat_with_dataset
from pydantic import BaseModel
from typing import List, Dict

router = APIRouter(
    prefix="/chat",
    tags=["chat"]
)

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    dataset_id: int
    message: str
    history: List[ChatMessage] = []

class ChatResponse(BaseModel):
    response: str

@router.post("/", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    dataset = db.query(Dataset).filter(Dataset.id == request.dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    if not dataset.schema_info:
        raise HTTPException(status_code=400, detail="Dataset schema is missing")

    # Convert history to dict format expected by service
    history_dicts = [{"role": msg.role, "content": msg.content} for msg in request.history]
    
    ai_response = await chat_with_dataset(request.message, dataset.schema_info, history_dicts)
    
    return ChatResponse(response=ai_response)
