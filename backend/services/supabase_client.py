from supabase import create_client, Client
from core.config import settings

def get_supabase_client() -> Client | None:
    if not settings.SUPABASE_URL or settings.SUPABASE_URL == "your_supabase_project_url":
        return None
    if not settings.SUPABASE_KEY or settings.SUPABASE_KEY == "your_supabase_anon_or_service_key":
        return None
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)

supabase = get_supabase_client()