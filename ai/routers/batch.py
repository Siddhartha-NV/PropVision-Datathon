from fastapi import APIRouter, UploadFile, File
from typing import List
from services.clip_service import CLIPService
from services.vector_store import VectorStore
import uuid
import asyncio

router = APIRouter()


@router.post("/analyze")
async def batch_analyze(files: List[UploadFile] = File(...)):
    """Analyse multiple images at once. Returns sorted by quality score."""
    clip_svc = CLIPService.get_instance()
    vs = VectorStore.get_instance()
    results = []

    for file in files:
        if not file.content_type.startswith("image/"):
            continue
        image_bytes = await file.read()
        result = clip_svc.analyze(image_bytes)

        image_id = str(uuid.uuid4())
        vs.add(result["embedding"], {
            "id": image_id,
            "filename": file.filename,
            "room_type": result["room_type"],
            "design_style": result["design_style"],
            "quality_score": result["quality_score"],
            "listing_grade": result["listing_grade"],
            "condition": result["condition"],
            "lighting": result["lighting"],
            "spatial_size": result["spatial_size"],
        })

        result.pop("embedding", None)
        result["image_id"] = image_id
        result["filename"] = file.filename
        results.append(result)

    # Sort by quality — best images first
    results.sort(key=lambda x: -x["quality_score"])

    return {
        "results": results,
        "total": len(results),
        "best_image": results[0] if results else None,
        "average_quality": round(
            sum(r["quality_score"] for r in results) / len(results), 2
        ) if results else 0
    }
