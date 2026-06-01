from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    openai_api_key: str
    upload_dir: str = "uploads"
    chroma_dir: str = "chroma_db"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
