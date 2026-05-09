import os
from dotenv import load_dotenv

load_dotenv()
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from celery import Celery
from database import engine, Base
from routers import datasets, analysis, chat, websockets, reports

app = FastAPI(title="JPOT Analytics API", version="1.0.0")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For local development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
Base.metadata.create_all(bind=engine)

# Include routers
app.include_router(datasets.router)
app.include_router(analysis.router)
app.include_router(chat.router)
app.include_router(websockets.router)
app.include_router(reports.router)

# Setup Celery
redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")
celery_app = Celery(__name__, broker=redis_url, backend=redis_url)

@app.get("/")
def read_root():
    return {"message": "Welcome to JPOT Analytics API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
