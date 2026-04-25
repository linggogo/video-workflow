import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    model_name: str = "gpt-4o"
    redis_url: str = "redis://localhost:6379"
    langsmith_tracing: bool = False
    langsmith_api_key: Optional[str] = None
    langsmith_project: str = "video-workflow"
    
    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
