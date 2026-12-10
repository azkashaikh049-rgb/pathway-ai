import os
from dotenv import load_dotenv

# backend/.env file se variables load karna
load_dotenv()

class Settings:
    PROJECT_NAME: str = "Pathway Backend API"
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")

settings = Settings()