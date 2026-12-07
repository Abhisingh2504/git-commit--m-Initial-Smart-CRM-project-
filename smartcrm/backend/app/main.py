import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from . import models
from .routers import leads, dashboard

load_dotenv()
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SmartCRM API",
    description="CRM starter API built with FastAPI and PostgreSQL",
    version="1.0.0",
)

origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(leads.router)
app.include_router(dashboard.router)


@app.get("/")
def health():
    return {"message": "SmartCRM API is running", "docs": "/docs"}
