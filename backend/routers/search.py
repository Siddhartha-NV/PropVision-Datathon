from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import httpx
import os

router = APIRouter()
AI_URL = os.getenv("AI_SERVICE_URL", "http://ai:8001")


class SearchRequest(BaseModel):
    query: str
    top_k: int = 10
    min_quality: Optional[float] = None
    room_type: Optional[str] = None
    min_grade: Optional[str] = None


@router.post("/")
async def search(req: SearchRequest):
    """Proxy semantic search to AI service."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            f"{AI_URL}/search/semantic",
            json=req.model_dump()
        )
        return resp.json()


@router.get("/all")
async def get_all():
    """Get all indexed images."""
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.get(f"{AI_URL}/search/all")
        return resp.json()


@router.delete("/clear")
async def clear():
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.delete(f"{AI_URL}/search/clear")
        return resp.json()
