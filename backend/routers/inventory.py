import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from google import genai
from google.genai import types
from services.supabase_client import supabase

router = APIRouter(prefix="/inventory", tags=["Business Inventory"])


class InventoryItemCreate(BaseModel):
    user_id: str
    item_name: str
    category: str = "General"
    quantity: int = 0
    unit_price: float = 0.0
    low_stock_limit: int = 5


class QuantityUpdate(BaseModel):
    quantity: int


@router.get("/{user_id}")
def get_inventory(user_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    res = (
        supabase.table("business_inventory")
        .select("*")
        .eq("user_id", user_id)
        .order("updated_at", desc=True)
        .execute()
    )
    return {"items": res.data or []}


@router.post("/add")
def add_inventory_item(item: InventoryItemCreate):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    try:
        res = supabase.table("business_inventory").insert({
            "user_id": item.user_id,
            "item_name": item.item_name.strip(),
            "category": item.category.strip() or "General",
            "quantity": max(0, item.quantity),
            "unit_price": max(0.0, item.unit_price),
            "low_stock_limit": max(0, item.low_stock_limit),
        }).execute()
        return {"message": "Product added to stock", "item": res.data[0]}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.patch("/{item_id}")
def update_item_quantity(item_id: str, data: QuantityUpdate):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    try:
        new_qty = max(0, data.quantity)
        res = (
            supabase.table("business_inventory")
            .update({"quantity": new_qty})
            .eq("id", item_id)
            .execute()
        )
        return {"message": "Stock updated", "item": res.data[0] if res.data else None}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/{item_id}")
def delete_inventory_item(item_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    supabase.table("business_inventory").delete().eq("id", item_id).execute()
    return {"message": "Product deleted"}


@router.post("/ai-insights/{user_id}")
def inventory_ai_insights(user_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is missing")

    res = supabase.table("business_inventory").select("*").eq("user_id", user_id).execute()
    items = res.data or []
    if not items:
        return {"advice": "Your stock list is currently empty. Add a few products first to get AI restocking and inventory insights!"}

    stock_lines = [
        f"- {it['item_name']} (Category: {it['category']}, Qty: {it['quantity']}, Unit Price: ₹{it['unit_price']}, Low Limit: {it['low_stock_limit']})"
        for it in items
    ]
    prompt = (
        "Analyze this business's current stock & inventory and give practical advice:\n"
        + "\n".join(stock_lines)
        + "\n\nProvide 3 concise sections (no ### hashes, use bold headings):\n"
        "1. **Urgent Restock Alerts** (items at or below low limit)\n"
        "2. **Capital & Margin Optimization** (where cash is tied up vs high-value items)\n"
        "3. **Quick Action Tips** (bundles, clearance, or reorder suggestions)"
    )

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction="You are Pathway's Retail & E-Commerce Inventory Advisor. Give clear, practical stock management advice in Indian Rupees (₹).",
            ),
        )
        return {"advice": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")