from typing import List, Union
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import AnyHttpUrl, field_validator
import json


class Settings(BaseSettings):
    PROJECT_NAME: str = "NEXORA"
    TAGLINE: str = "Think. Navigate. Execute."
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    HOST: str = "127.0.0.1"
    PORT: int = 8000

    # MySQL Database
    DB_USER: str = "root"
    DB_PASSWORD: str = "root"
    DB_HOST: str = "127.0.0.1"
    DB_PORT: int = 3306
    DB_NAME: str = "nexora_db"
    DATABASE_URL: str = "mysql+pymysql://root:root@127.0.0.1:3306/nexora_db?charset=utf8mb4"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, str):
            return json.loads(v)
        return v

    # AI Configuration (Phase 2 readiness)
    GEMINI_API_KEY: str = ""

    # Storage
    STORAGE_DIR: str = "../storage"
    SCREENSHOTS_DIR: str = "../storage/screenshots"
    REPORTS_DIR: str = "../storage/reports"
    DOWNLOADS_DIR: str = "../storage/downloads"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="allow",
    )


settings = Settings()

