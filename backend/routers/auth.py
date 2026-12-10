from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.supabase_client import supabase

router = APIRouter(prefix="/auth", tags=["Authentication"])


class AuthRequest(BaseModel):
    email: str
    password: str
    full_name: str | None = None


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    access_token: str
    refresh_token: str
    new_password: str


@router.post("/signup")
def signup(user_data: AuthRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    try:
        response = supabase.auth.sign_up({
            "email": user_data.email,
            "password": user_data.password,
            "options": {
                "data": {"full_name": user_data.full_name or ""}
            }
        })
        if response.user is None:
            raise HTTPException(status_code=400, detail="Signup failed")

        supabase.table("profiles").upsert({
            "id": response.user.id,
            "email": response.user.email,
            "full_name": user_data.full_name or "",
            "selected_path": "student"
        }).execute()

        return {
            "message": "Signup successful",
            "user_id": response.user.id,
            "email": response.user.email,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
def login(user_data: AuthRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    try:
        response = supabase.auth.sign_in_with_password({
            "email": user_data.email,
            "password": user_data.password,
        })
        if response.session is None:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        return {
            "message": "Login successful",
            "access_token": response.session.access_token,
            "user": {
                "id": response.user.id,
                "email": response.user.email,
            },
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    try:
        supabase.auth.reset_password_for_email(
            data.email,
            {"redirect_to": "http://localhost:5173"}
        )
        return {
            "message": "Reset link sent! Check your Gmail (and Spam folder)."
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    try:
        supabase.auth.set_session(data.access_token, data.refresh_token)
        supabase.auth.update_user({"password": data.new_password})
        return {"message": "Password updated successfully! Please log in now."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))