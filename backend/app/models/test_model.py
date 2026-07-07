from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.models.base_model import BaseModel


class TestModel(BaseModel):
    __tablename__ = "test_models"

    name: Mapped[str] = mapped_column(String(100))
