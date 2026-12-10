from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from services.supabase_client import supabase
from routers import auth, profile, guidance, inventory

app = FastAPI(title="Pathway Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(guidance.router)
app.include_router(inventory.router)


@app.get("/")
def read_root():
    return {"message": "Welcome to Pathway API"}


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "Pathway Backend",
        "supabase_connected": supabase is not None,
    }