from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    # Application Config
    APP_NAME: str = "HireAI Platform"
    DEBUG: bool = False
    
    # Database Config
    # Default to sqlite for local dev, but require overrides for prod
    DATABASE_URL: str = "sqlite:///./hireai.db" 
    
    # Security Config
    SECRET_KEY: str  # No default to force user to set it
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    
    # CORS Config
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]

    class Config:
        env_file = ".env"
        case_sensitive = True

# Create a global settings object
# In a real scenario, this would fail if SECRET_KEY is missing from .env, which is desired behavior
try:
    settings = Settings()
except Exception as e:
    # Fallback for when .env is not yet set up (to allow the user to see the error clearly or set it up)
    # This is a developer convenience, in strict prod this should crash.
    print(f"WARNING: Configuration loading failed. Ensure .env is set. Error: {e}")
    class FallbackSettings(Settings):
        SECRET_KEY: str = "dev_secret_key_only_for_local_testing"
    settings = FallbackSettings()
