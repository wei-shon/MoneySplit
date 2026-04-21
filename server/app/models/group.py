import secrets
from datetime import datetime
from typing import Literal, Optional

from beanie import Document
from bson import ObjectId
from pydantic import BaseModel, Field


Category = Literal["food", "transport", "lodging", "entertainment", "shopping", "other"]
SplitMethod = Literal["equal", "amount", "shares"]


def _new_id() -> str:
    return str(ObjectId())


def _seed() -> str:
    return secrets.token_urlsafe(6)[:8]


def _invite_token() -> str:
    return secrets.token_urlsafe(8)


class Share(BaseModel):
    memberId: str
    amount: float


class Member(BaseModel):
    id: str = Field(default_factory=_new_id)
    name: str
    avatarSeed: str = Field(default_factory=_seed)
    userId: Optional[str] = None


class Expense(BaseModel):
    id: str = Field(default_factory=_new_id)
    title: str
    amount: float
    category: Category = "other"
    payerId: str
    shares: list[Share] = []
    splitMethod: SplitMethod = "equal"
    date: str  # yyyy-mm-dd
    note: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)


class Group(Document):
    name: str
    announcement: str = ""
    bannerColor: str = "emerald"
    ownerId: str
    userIds: list[str] = []
    members: list[Member] = []
    expenses: list[Expense] = []
    inviteToken: str = Field(default_factory=_invite_token)
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "groups"

    def touch(self) -> None:
        self.updatedAt = datetime.utcnow()

    def to_public(self) -> dict:
        data = self.model_dump(mode="json")
        data["id"] = str(self.id)
        data.pop("_id", None)
        data.pop("revision_id", None)
        return data
