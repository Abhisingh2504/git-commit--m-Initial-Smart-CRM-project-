from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Lead
from ..schemas import DashboardStats

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def dashboard_stats(db: Session = Depends(get_db)):
    total = db.scalar(select(func.count()).select_from(Lead)) or 0
    new = db.scalar(select(func.count()).select_from(Lead).where(Lead.status == "New")) or 0
    qualified = db.scalar(select(func.count()).select_from(Lead).where(Lead.status == "Qualified")) or 0
    converted = db.scalar(select(func.count()).select_from(Lead).where(Lead.status == "Converted")) or 0
    return DashboardStats(
        total_leads=total,
        new_leads=new,
        qualified_leads=qualified,
        converted_leads=converted,
    )
