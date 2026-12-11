import os
import json
import uuid
import time
from datetime import date
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from google import genai
from google.genai import types
from services.supabase_client import supabase

router = APIRouter(prefix="/guidance", tags=["AI Guidance"])
FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.5-flash-lite"]

ACTIVE_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"]

def generate_with_fallback(client, model="gemini-3.5-flash-lite", contents=None, config=None):
    models_to_try = [model] + [m for m in ACTIVE_MODELS if m != model]
    for idx, model_name in enumerate(models_to_try):
        for attempt in range(3):
            try:
                return client.models.generate_content(model=model_name, contents=contents, config=config)
            except Exception as err:
                err_str = str(err)
                if ("503" in err_str or "UNAVAILABLE" in err_str or "429" in err_str) and attempt < 2:
                    time.sleep(2 * (attempt + 1))
                    continue
                if ("404" in err_str or "NOT_FOUND" in err_str or "503" in err_str or "UNAVAILABLE" in err_str) and idx < len(models_to_try) - 1:
                    break
                raise

class ChatRequest(BaseModel):
    message: str
    path: str = "student"
    user_id: str | None = None
    session_id: str | None = None
    persona: str = "empathetic"
    mood: str = ""


class StrategyBuilderRequest(BaseModel):
    business_type: str
    budget: str
    objective: str
    user_id: str | None = None


class MarketAnalyzerRequest(BaseModel):
    business_idea: str
    target_market: str = ""
    user_id: str | None = None


class RoleplayRequest(BaseModel):
    scenario: str  # "customer" | "investor" | "supplier"
    business_context: str
    user_message: str
    history: list[dict] = []
    finish_and_score: bool = False


class StudyPlannerRequest(BaseModel):
    subjects: str
    weak_areas: str
    exam_date: str
    daily_hours: str = "3 hours"
    user_id: str | None = None


class CareerGapRequest(BaseModel):
    education: str
    interests: str
    target_role: str = ""
    user_id: str | None = None


class ReframeRequest(BaseModel):
    negative_thought: str
    situation: str = ""
    user_id: str | None = None


class HabitCreateRequest(BaseModel):
    user_id: str
    habit_name: str
    target_days: int = 21


class RoadmapStep(BaseModel):
    step_number: int
    title: str
    detail: str
    status: str


class RoadmapResponse(BaseModel):
    bubbles: list[str]
    roadmap_title: str
    steps: list[RoadmapStep]


def save_tool_to_history(
    user_id: str | None,
    field: str,
    title: str,
    user_summary: str,
    bubbles: list[str],
    roadmap_title: str,
    steps: list[dict],
) -> str:
    session_id = str(uuid.uuid4())
    if supabase and user_id:
        rows = [
            {
                "user_id": user_id,
                "field": field,
                "session_id": session_id,
                "title": title[:40],
                "role": "user",
                "content": user_summary,
            }
        ]
        for b in bubbles:
            if b.strip():
                rows.append({
                    "user_id": user_id,
                    "field": field,
                    "session_id": session_id,
                    "title": title[:40],
                    "role": "ai",
                    "content": b.strip(),
                })
        supabase.table("chat_messages").insert(rows).execute()

        supabase.table("session_roadmaps").upsert({
            "session_id": session_id,
            "user_id": user_id,
            "field": field,
            "roadmap_title": roadmap_title,
            "steps": steps,
        }).execute()
    return session_id


@router.get("/memory/{user_id}/{field}")
def get_cross_session_memory(user_id: str, field: str):
    if not supabase:
        return {"has_memory": False}
    try:
        res = (
            supabase.table("chat_messages")
            .select("session_id, title, content, created_at")
            .eq("user_id", user_id)
            .eq("field", field)
            .eq("role", "user")
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        if not res.data:
            return {"has_memory": False}
        last = res.data[0]
        return {
            "has_memory": True,
            "last_session_id": last.get("session_id"),
            "last_topic": last.get("title") or last.get("content", "")[:45],
            "last_message": last.get("content", ""),
        }
    except Exception:
        return {"has_memory": False}


@router.get("/sessions/{user_id}/{field}")
def list_sessions(user_id: str, field: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    res = (
        supabase.table("chat_messages")
        .select("session_id, title, created_at")
        .eq("user_id", user_id)
        .eq("field", field)
        .order("created_at", desc=True)
        .execute()
    )
    seen = set()
    sessions = []
    for row in (res.data or []):
        sid = row.get("session_id") or "default-session"
        if sid not in seen:
            seen.add(sid)
            sessions.append({
                "session_id": sid,
                "title": row.get("title") or "Conversation",
                "created_at": row.get("created_at"),
            })
    return {"sessions": sessions}


@router.get("/session/{session_id}")
def get_session_messages(session_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    res = (
        supabase.table("chat_messages")
        .select("id, role, content, created_at")
        .eq("session_id", session_id)
        .order("created_at", desc=False)
        .execute()
    )
    rm_res = (
        supabase.table("session_roadmaps")
        .select("roadmap_title, steps")
        .eq("session_id", session_id)
        .execute()
    )
    roadmap = rm_res.data[0] if rm_res.data else None
    return {"messages": res.data or [], "roadmap": roadmap}


@router.delete("/session/{session_id}")
def delete_session(session_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    supabase.table("chat_messages").delete().eq("session_id", session_id).execute()
    supabase.table("session_roadmaps").delete().eq("session_id", session_id).execute()
    return {"message": "Session deleted"}


# ---------------- BUSINESS TOOLS ----------------
@router.post("/business/strategy")
def build_business_strategy(req: StrategyBuilderRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is missing in backend/.env")

    prompt = (
        f"You are a 1-on-1 Business Counsellor. The user submitted:\n"
        f"- Business Type: {req.business_type}\n"
        f"- Budget: {req.budget}\n"
        f"- Main Objective: {req.objective}\n\n"
        f"1. In 'bubbles': Split your response into 2 or 3 short conversational bubbles (Target Audience & Sales insight, Budget Split in ₹, and 1-2 follow-up questions).\n"
        f"2. In 'roadmap_title' and 'steps': Build a 5-step start-to-end execution roadmap (1. Location & Licensing -> 2. Equipment & Raw Materials -> 3. Shop Setup & Branding -> 4. Pricing & Catalog -> 5. Launch & 30-Day Marketing). Each step needs step_number, title, detail, and status ('in_progress' for step 1, 'upcoming' for rest)."
    )
    try:
        client = genai.Client(api_key=api_key)
        response = generate_with_fallback(client,
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RoadmapResponse,
            ),
        )
        parsed = json.loads(response.text)
        bubbles = parsed.get("bubbles") or ["Let's build your business plan step by step!"]
        roadmap_title = parsed.get("roadmap_title", f"{req.business_type} Roadmap")
        steps = parsed.get("steps", [])

        user_summary = f"Business Strategy Builder: {req.business_type} (Budget: {req.budget}, Goal: {req.objective})"
        session_id = save_tool_to_history(
            req.user_id,
            "founder",
            f"Strategy: {req.business_type}",
            user_summary,
            bubbles,
            roadmap_title,
            steps,
        )
        return {
            "reply": "\n\n".join(bubbles),
            "bubbles": bubbles,
            "user_summary": user_summary,
            "roadmap": {"roadmap_title": roadmap_title, "steps": steps},
            "session_id": session_id,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")


@router.post("/business/analyzer")
def analyze_market_competitors(req: MarketAnalyzerRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is missing in backend/.env")

    prompt = (
        f"Analyze Market & Competitors for: {req.business_idea} (Market: {req.target_market or 'Local'}).\n"
        f"1. In 'bubbles': Split into 2-3 short bubbles covering Key Competitors & Opportunities, SWOT & Pricing Strategy, and 1 follow-up question.\n"
        f"2. In 'roadmap_title' and 'steps': Build a 5-step go-to-market & competitive action roadmap with step_number, title, detail, and status ('in_progress' for step 1, 'upcoming' for rest)."
    )
    try:
        client = genai.Client(api_key=api_key)
        response = generate_with_fallback(client,
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RoadmapResponse,
            ),
        )
        parsed = json.loads(response.text)
        bubbles = parsed.get("bubbles") or ["Here is your initial market snapshot."]
        roadmap_title = parsed.get("roadmap_title", f"{req.business_idea} Market Plan")
        steps = parsed.get("steps", [])

        user_summary = f"Market Analyzer: {req.business_idea}"
        session_id = save_tool_to_history(
            req.user_id,
            "founder",
            f"Market: {req.business_idea}",
            user_summary,
            bubbles,
            roadmap_title,
            steps,
        )
        return {
            "reply": "\n\n".join(bubbles),
            "bubbles": bubbles,
            "user_summary": user_summary,
            "roadmap": {"roadmap_title": roadmap_title, "steps": steps},
            "session_id": session_id,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")


@router.post("/business/roleplay")
def business_scenario_roleplay(req: RoleplayRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is missing in backend/.env")

    personas = {
        "customer": "You are a skeptical, price-conscious customer shopping at the user's business. Ask tough questions about price, quality, delivery, or discounts in 2-3 short sentences. Match the user's language (English or Hinglish).",
        "investor": "You are a sharp Angel Investor evaluating the user's business pitch. Ask pointed questions about profit margins, customer acquisition, and competition in 2-3 short sentences. Match the user's language.",
        "supplier": "You are a wholesale raw-material supplier negotiating bulk rates and minimum order quantities with the user. Be realistic and firm in 2-3 short sentences. Match the user's language.",
    }
    persona_prompt = personas.get(req.scenario, personas["customer"])

    convo = "\n".join(
        [f"{'Founder' if m.get('role') == 'user' else 'Roleplay Partner'}: {m.get('text', '')}" for m in req.history]
    )

    if req.finish_and_score:
        prompt = (
            f"Business Context: {req.business_context}\n"
            f"Roleplay Transcript:\n{convo}\n\n"
            f"Step out of character now as Pathway's Business Coach and give a crisp Scorecard:\n"
            f"- **Score:** X / 10\n"
            f"- **What You Did Well:** 2 bullet points\n"
            f"- **How to Improve Next Time:** 2 practical tips"
        )
        sys_inst = "You are an encouraging business negotiation & pitch coach. Keep feedback concise, actionable, and clear."
    else:
        prompt = (
            f"Business Context: {req.business_context}\n"
            f"Conversation so far:\n{convo}\n"
            f"Founder's latest reply: {req.user_message}\n\n"
            f"Stay strictly in character and respond naturally in 2-3 short sentences."
        )
        sys_inst = persona_prompt

    try:
        client = genai.Client(api_key=api_key)
        response = generate_with_fallback(client,
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(system_instruction=sys_inst),
        )
        return {"reply": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Roleplay error: {str(e)}")


# ---------------- STUDENT TOOLS ----------------
@router.post("/student/study-planner")
def build_student_study_planner(req: StudyPlannerRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is missing in backend/.env")

    prompt = (
        f"You are an empathetic Academic & Exam Counsellor. Create a practical study plan for:\n"
        f"- Subjects: {req.subjects}\n"
        f"- Weak Areas: {req.weak_areas}\n"
        f"- Exam Date / Target: {req.exam_date}\n"
        f"- Daily Study Time: {req.daily_hours}\n\n"
        f"1. In 'bubbles': Break into 2-3 short supportive bubbles: how to tackle the weak subjects using 25-min Pomodoro blocks, a calm exam-stress tip, and 1 follow-up question.\n"
        f"2. In 'roadmap_title' and 'steps': Build a 5-step exam preparation & revision roadmap with step_number, title, detail, and status ('in_progress' for step 1, 'upcoming' for rest)."
    )
    try:
        client = genai.Client(api_key=api_key)
        response = generate_with_fallback(client,
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RoadmapResponse,
            ),
        )
        parsed = json.loads(response.text)
        bubbles = parsed.get("bubbles") or ["Let's conquer your syllabus one Pomodoro session at a time!"]
        roadmap_title = parsed.get("roadmap_title", "Exam Study Roadmap")
        steps = parsed.get("steps", [])

        user_summary = f"Exam Study Planner: {req.subjects} (Weak: {req.weak_areas}, Exam: {req.exam_date})"
        session_id = save_tool_to_history(
            req.user_id,
            "student",
            f"Study Plan: {req.subjects}",
            user_summary,
            bubbles,
            roadmap_title,
            steps,
        )
        return {
            "reply": "\n\n".join(bubbles),
            "bubbles": bubbles,
            "user_summary": user_summary,
            "roadmap": {"roadmap_title": roadmap_title, "steps": steps},
            "session_id": session_id,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")


@router.post("/student/career-gap")
def analyze_career_skill_gap(req: CareerGapRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is missing in backend/.env")

    prompt = (
        f"You are a Career & Skill-Gap Counsellor. Analyze:\n"
        f"- Current Education: {req.education}\n"
        f"- Interests & Strengths: {req.interests}\n"
        f"- Target Role / Curiosity: {req.target_role or 'Open to best fit'}\n\n"
        f"1. In 'bubbles': Split into 2-3 short bubbles: best-fit career path, top 3 missing skills/certifications to learn first, and 1 follow-up question.\n"
        f"2. In 'roadmap_title' and 'steps': Build a 5-step Career & Skill-Building Flowchart Roadmap (1. Core Skill Foundation -> 2. Hands-on Projects -> 3. Certification -> 4. Resume & LinkedIn -> 5. Internship / Job Launch) with step_number, title, detail, and status ('in_progress' for step 1, 'upcoming' for rest)."
    )
    try:
        client = genai.Client(api_key=api_key)
        response = generate_with_fallback(client,
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RoadmapResponse,
            ),
        )
        parsed = json.loads(response.text)
        bubbles = parsed.get("bubbles") or ["Here is your personalized career & skill-gap path."]
        roadmap_title = parsed.get("roadmap_title", "Career & Skill Roadmap")
        steps = parsed.get("steps", [])

        user_summary = f"Career & Skill-Gap Analyzer: {req.education} ({req.interests})"
        session_id = save_tool_to_history(
            req.user_id,
            "student",
            f"Career: {req.target_role or req.education}",
            user_summary,
            bubbles,
            roadmap_title,
            steps,
        )
        return {
            "reply": "\n\n".join(bubbles),
            "bubbles": bubbles,
            "user_summary": user_summary,
            "roadmap": {"roadmap_title": roadmap_title, "steps": steps},
            "session_id": session_id,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")


# ---------------- SELF-DEVELOPMENT TOOLS ----------------
@router.post("/growth/reframe")
def cognitive_reframing_exercise(req: ReframeRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY is missing in backend/.env")

    prompt = (
        f"You are a warm, calm Cognitive Reframing & Mindset Counsellor.\n"
        f"- Negative Thought / Self-Doubt: {req.negative_thought}\n"
        f"- Situation Context: {req.situation or 'General overthinking'}\n\n"
        f"1. In 'bubbles': Break into 3 gentle bubbles: (a) validate their emotion without judgment, (b) offer a realistic, balanced reframe of that thought, and (c) ask 1 grounding follow-up question.\n"
        f"2. In 'roadmap_title' and 'steps': Build a 4-step Calm & Reframing Action Plan with step_number, title, detail, and status ('in_progress' for step 1, 'upcoming' for rest)."
    )
    try:
        client = genai.Client(api_key=api_key)
        response = generate_with_fallback(client,
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=RoadmapResponse,
            ),
        )
        parsed = json.loads(response.text)
        bubbles = parsed.get("bubbles") or ["Take a slow breath—let's look at this thought together."]
        roadmap_title = parsed.get("roadmap_title", "Mindset & Calm Action Plan")
        steps = parsed.get("steps", [])

        user_summary = f"Thought Challenger: \"{req.negative_thought}\""
        session_id = save_tool_to_history(
            req.user_id,
            "growth",
            f"Reframe: {req.negative_thought[:25]}",
            user_summary,
            bubbles,
            roadmap_title,
            steps,
        )
        return {
            "reply": "\n\n".join(bubbles),
            "bubbles": bubbles,
            "user_summary": user_summary,
            "roadmap": {"roadmap_title": roadmap_title, "steps": steps},
            "session_id": session_id,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")


@router.get("/growth/habits/{user_id}")
def get_user_habits(user_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    res = (
        supabase.table("personal_habits")
        .select("*")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )
    return {"habits": res.data or []}


@router.post("/growth/habits/add")
def add_user_habit(req: HabitCreateRequest):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    res = supabase.table("personal_habits").insert({
        "user_id": req.user_id,
        "habit_name": req.habit_name.strip(),
        "streak_days": 0,
        "target_days": req.target_days or 21,
        "last_checked_date": "",
    }).execute()
    return {"habit": res.data[0]}


@router.post("/growth/habits/checkin/{habit_id}")
def checkin_user_habit(habit_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    existing = supabase.table("personal_habits").select("*").eq("id", habit_id).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Habit not found")
    row = existing.data[0]
    today_str = date.today().isoformat()
    if row.get("last_checked_date") == today_str:
        return {"habit": row, "already_checked": True}

    new_streak = int(row.get("streak_days") or 0) + 1
    updated = (
        supabase.table("personal_habits")
        .update({"streak_days": new_streak, "last_checked_date": today_str})
        .eq("id", habit_id)
        .execute()
    )
    return {"habit": updated.data[0], "already_checked": False}


@router.delete("/growth/habits/{habit_id}")
def delete_user_habit(habit_id: str):
    if not supabase:
        raise HTTPException(status_code=500, detail="Supabase is not connected")
    supabase.table("personal_habits").delete().eq("id", habit_id).execute()
    return {"message": "Habit deleted"}


# ---------------- CORE 1-ON-1 CHAT ----------------
@router.post("/chat")
def guidance_chat(req: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return {"reply": "GEMINI_API_KEY is missing in backend/.env file.", "bubbles": ["GEMINI_API_KEY is missing."], "source": "error"}

    field_roles = {
        "student": "dedicated Student & Career Counsellor (strictly academics, study habits, exams, degrees, and career paths)",
        "founder": "dedicated 1-on-1 Business Establishment & Growth Counsellor (strictly starting, setting up, designing, sourcing, pricing, and growing a business from start to finish)",
        "growth": "dedicated Personal Growth & Life Counsellor (strictly daily habits, stress, confidence, mindfulness, and life goals)",
    }
    role_desc = field_roles.get(req.path, field_roles["student"])

    persona_style = (
        "Adopt a warm, gentle, Empathetic Listener tone: validate their feelings first, encourage them calmly, and guide without pressure."
        if req.persona == "empathetic"
        else "Adopt a crisp, direct, Practical Mentor tone: focus on execution, numbers, accountability, and clear next actions."
    )

    mood_line = f"User's current mood/state from check-in: {req.mood}." if req.mood.strip() else ""

    system_prompt = f"""
You are Pathway's {role_desc}.
{persona_style}
{mood_line}

CRITICAL WHATSAPP-STYLE 1-ON-1 COUNSELLOR RULES:
1. Break your response into 2 or 3 SHORT chat 'bubbles' (each bubble 1-2 sentences max, like a real human texting on WhatsApp—never one big block of text).
2. Bubble 1: Acknowledge & validate what the user shared (and connect to their mood/past session if relevant).
3. Bubble 2: Give ONE crisp, practical insight or mini-step.
4. Bubble 3: Ask 1 or 2 focused FOLLOW-UP QUESTIONS to understand their exact situation step-by-step.
5. Match the user's language naturally (Hindi/Hinglish or English).
6. Continuously update the start-to-end 'steps' roadmap (4 to 6 steps) for the right-side panel based on everything discussed so far.
   Each step must have: "step_number" (int), "title" (str), "detail" (str), and "status" ("completed" | "in_progress" | "upcoming").
"""

    active_session_id = req.session_id or str(uuid.uuid4())
    chat_title = (req.message[:36] + "...") if len(req.message) > 36 else req.message

    history_context = ""
    if supabase and req.user_id and req.session_id:
        past = (
            supabase.table("chat_messages")
            .select("role, content, title")
            .eq("session_id", req.session_id)
            .order("created_at", desc=False)
            .limit(14)
            .execute()
        )
        if past.data:
            chat_title = past.data[0].get("title") or chat_title
            lines = [
                f"{'User' if m['role'] == 'user' else 'Counsellor'}: {m['content']}"
                for m in past.data
            ]
            history_context = "Conversation so far:\n" + "\n".join(lines) + "\n\n"
    elif supabase and req.user_id and not req.session_id:
        prev = (
            supabase.table("chat_messages")
            .select("title, content")
            .eq("user_id", req.user_id)
            .eq("field", req.path)
            .eq("role", "user")
            .order("created_at", desc=True)
            .limit(2)
            .execute()
        )
        if prev.data:
            prev_topics = "; ".join([p.get("content", "")[:80] for p in prev.data])
            history_context = f"Cross-session memory (what user worked on in their last visit): {prev_topics}\n\n"

    try:
        client = genai.Client(api_key=api_key)
        full_prompt = f"{history_context}User's latest message: {req.message}"
        response = generate_with_fallback(client,
            model="gemini-3.5-flash-lite",
            contents=full_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                response_schema=RoadmapResponse,
            ),
        )
        parsed = json.loads(response.text)
        bubbles = parsed.get("bubbles") or ["I hear you! Tell me a little more so we can plan your next step."]
        reply_text = "\n\n".join(bubbles)
        roadmap_title = parsed.get("roadmap_title", "Your Step-by-Step Roadmap")
        steps = parsed.get("steps", [])

        if supabase and req.user_id:
            rows_to_insert = [
                {
                    "user_id": req.user_id,
                    "field": req.path,
                    "session_id": active_session_id,
                    "title": chat_title,
                    "role": "user",
                    "content": req.message,
                }
            ]
            for b in bubbles:
                if b.strip():
                    rows_to_insert.append({
                        "user_id": req.user_id,
                        "field": req.path,
                        "session_id": active_session_id,
                        "title": chat_title,
                        "role": "ai",
                        "content": b.strip(),
                    })
            supabase.table("chat_messages").insert(rows_to_insert).execute()

            supabase.table("session_roadmaps").upsert({
                "session_id": active_session_id,
                "user_id": req.user_id,
                "field": req.path,
                "roadmap_title": roadmap_title,
                "steps": steps,
            }).execute()

        return {
            "reply": reply_text,
            "bubbles": bubbles,
            "roadmap": {"roadmap_title": roadmap_title, "steps": steps},
            "session_id": active_session_id,
            "title": chat_title,
            "source": "gemini",
        }
    except Exception as e:
        err_str = str(e)
        if "503" in err_str or "UNAVAILABLE" in err_str or "429" in err_str:
            return {
                "reply": "Our AI Counsellor is experiencing a brief traffic surge right now, so I've prepared an immediate starter plan based on your input:\n\n1. **Prioritize Your Core Strength:** Focus your next 2 weeks on projects and subjects that match your strongest logical/analytical area.\n2. **Build a Proof-of-Work Portfolio:** Create 1 real-world mini project or case study to validate your aptitude.\n3. **Deep-Dive Follow-Up:** Send 'Continue' in 10 seconds and I will expand this into your full customized career roadmap!",
                "bubbles": [
                    "Our AI Counsellor is experiencing a brief traffic surge right now, so I've prepared an immediate starter plan based on your input.",
                    "Click send or type 'Continue' in a few seconds and I'll generate your full detailed roadmap!"
                ],
                "roadmap": {
                    "roadmap_title": "Starter Action Roadmap",
                    "steps": [
                        {"step": "1", "title": "Leverage Core Strength", "detail": "Focus on your highest-scoring aptitude domain for the next 14 days."},
                        {"step": "2", "title": "Build Practical Proof", "detail": "Complete one hands-on project or structured practice sprint."},
                        {"step": "3", "title": "Full AI Deep-Dive", "detail": "Reply 'Continue' once server load clears for your complete 3-career breakdown."}
                    ]
                },
                "session_id": active_session_id,
                "title": chat_title,
                "source": "fallback",
            }
        return {"reply": f"Gemini API error: {err_str}", "bubbles": [f"Gemini API error: {err_str}"], "session_id": active_session_id}