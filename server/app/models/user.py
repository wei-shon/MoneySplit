import secrets
from datetime import datetime

from beanie import Document
from pydantic import EmailStr, Field
from pymongo import ASCENDING, IndexModel


def _seed() -> str:
    return secrets.token_urlsafe(6)[:8]


class User(Document):
    email: EmailStr
    name: str
    passwordHash: str
    avatarSeed: str = Field(default_factory=_seed)
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
        indexes = [IndexModel([("email", ASCENDING)], unique=True)]
