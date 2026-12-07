from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LeadBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=3, max_length=255)
    phone: str = Field(default="", max_length=30)
    company: str = Field(default="", max_length=160)
    source: str = Field(default="Website", max_length=80)
    status: str = Field(default="New", max_length=30)
    notes: str = Field(default="", max_length=3000)


class LeadCreate(LeadBase):
    pass


class LeadUpdate(LeadBase):
    pass


class LeadOut(LeadBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class DashboardStats(BaseModel):
    total_leads: int
    new_leads: int
    qualified_leads: int
    converted_leads: int
