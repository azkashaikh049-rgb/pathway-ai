from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.supabase_client import supabase

router = APIRouter(prefix="/profile", tags=["User Profile"])


class PathUpdateRequest(BaseModel):
    user_id: str
    email: str
    selected_path: str


@router.get("/{user_id}")
def get_profile(user_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    res = supabase.table("profiles").select("*").eq("id", user_id).execute()
    if not res.data:
        return {"selected_path": "student"}
    return res.data[0]


@router.post("/path")
def update_path(data: PathUpdateRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    try:
        res = supabase.table("profiles").upsert({
            "id": data.user_id,
            "email": data.email,
            "selected_path": data.selected_path
        }).execute()
        return {"message": "Path saved", "profile": res.data[0]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))