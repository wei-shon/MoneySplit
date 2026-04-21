from urllib.parse import urlparse

from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings
from app.models.user import User
from app.models.group import Group

_client: AsyncIOMotorClient | None = None


def _db_name_from_uri(uri: str) -> str:
    parsed = urlparse(uri)
    path = (parsed.path or "").lstrip("/")
    return path or "moneysplit"


async def connect_db() -> None:
    global _client
    _client = AsyncIOMotorClient(settings.mongodb_uri)
    db_name = _db_name_from_uri(settings.mongodb_uri)
    await init_beanie(database=_client[db_name], document_models=[User, Group])
    print(f"[db] connected to {settings.mongodb_uri} (db={db_name})")


async def disconnect_db() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None
