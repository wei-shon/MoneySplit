from functools import cached_property
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    mongodb_uri: str = "mongodb://localhost:27017/moneysplit"
    port: int = 4000
    jwt_secret: str = "dev-moneysplit-secret-please-change-in-prod"
    jwt_expires_days: int = 30
    client_origin: str = "http://localhost:5173"

    @cached_property
    def client_origins(self) -> list[str]:
        return [o.strip() for o in self.client_origin.split(",") if o.strip()]


settings = Settings()

if settings.jwt_secret.startswith("dev-"):
    # 僅在 dev 環境提醒
    print("[warn] JWT_SECRET 為預設值，上線前請改成隨機長字串")
