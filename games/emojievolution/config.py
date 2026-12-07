# Configuration file for Emoji Evolution
import os
from typing import Optional
from dotenv import load_dotenv

# Explicitly load .env file
load_dotenv()

class Settings:
    # API Configuration
    api_host: str = os.getenv("API_HOST", "0.0.0.0")
    api_port: int = int(os.getenv("API_PORT", "8000"))
    
    # OpenWebUI Configuration
    openwebui_api_url: str = os.getenv("OPENWEBUI_API_URL", "http://REDACTED-INTERNAL-IP:8080")
    openwebui_api_key: str = os.getenv("OPENWEBUI_API_KEY", "")
    openwebui_model: str = os.getenv("OPENWEBUI_MODEL", "gemma3:1b")
    
    # Debug Settings
    debug: bool = os.getenv("DEBUG", "false").lower() == "true"
    log_level: str = os.getenv("LOG_LEVEL", "info")
    
    @property
    def is_configured(self) -> bool:
        """Check if API credentials are properly configured"""
        return bool(self.openwebui_api_key and self.openwebui_api_key != "your-api-key-here")

settings = Settings()
