from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any

class DatasetBase(BaseModel):
    original_filename: str
    file_size_bytes: int

class DatasetCreate(DatasetBase):
    filename: str
    file_path: str
    row_count: Optional[int] = None
    column_count: Optional[int] = None
    schema_info: Optional[Dict[str, Any]] = None

class DatasetResponse(DatasetBase):
    id: int
    filename: str
    row_count: Optional[int]
    column_count: Optional[int]
    schema_info: Optional[Dict[str, Any]]
    created_at: datetime

    class Config:
        from_attributes = True
