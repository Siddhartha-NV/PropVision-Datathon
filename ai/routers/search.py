from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from services.clip_service import CLIPService
from services.vector_store import VectorStore

router = APIRouter()


class SearchRequest(BaseModel):
    query: str                          # e.g. "bright Scandinavian kitchen"
    top_k: int = 10
    min_quality: Optional[float] = None # filter: only show quality >= this
    room_type: Optional[str] = None     # filter: only show this room type
    min_grade: Optional[str] = None     # filter: A+, A, B, C, D


GRADE_ORDER = {"A+": 5, "A": 4, "B": 3, "C": 2, "D": 1}


@router.post("/semantic")
async def semantic_search(req: SearchRequest):
    """
    Natural language → ranked image results.
    Combines CLIP semantic similarity with optional hard filters.
    """
    vs = VectorStore.get_instance()
    clip_svc = CLIPService.get_instance()

    if vs.count() == 0:
        return {"results": [], "total": 0, "query": req.query}

    # Encode query text with CLIP
    import clip, torch
    device = clip_svc.device
    tokens = clip.tokenize([req.query]).to(device)
    with torch.no_grad():
        q_feat = clip_svc.model.encode_text(tokens)
        q_feat /= q_feat.norm(dim=-1, keepdim=True)
    query_embedding = q_feat.cpu().numpy().flatten().tolist()

    # FAISS search
    raw_results = vs.search(query_embedding, top_k=req.top_k * 3)  # oversample for filtering

    # Apply filters
    filtered = []
    for r in raw_results:
        if req.min_quality and r["quality_score"] < req.min_quality:
            continue
        if req.room_type and r["room_type"].lower() != req.room_type.lower():
            continue
        if req.min_grade:
            if GRADE_ORDER.get(r["listing_grade"], 0) < GRADE_ORDER.get(req.min_grade, 0):
                continue
        filtered.append(r)

    return {
        "results": filtered[:req.top_k],
        "total": len(filtered),
        "query": req.query
    }


@router.get("/all")
async def get_all_images():
    """Return all indexed images with their metadata."""
    vs = VectorStore.get_instance()
    return {"images": vs.get_all(), "total": vs.count()}


@router.delete("/clear")
async def clear_index():
    """Clear the vector store (useful for demo resets)."""
    vs = VectorStore.get_instance()
    vs.clear()
    return {"message": "Index cleared"}
