from fastapi import APIRouter, UploadFile, File, HTTPException
from services.clip_service import CLIPService
from services.vector_store import VectorStore
import uuid

router = APIRouter()


@router.post("/image")
async def classify_image(file: UploadFile = File(...)):
    """Analyse a single image — returns room type, style, quality score, grade."""
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")

    image_bytes = await file.read()
    clip_svc = CLIPService.get_instance()
    result = clip_svc.analyze(image_bytes)

    # Auto-index into vector store for future searches
    image_id = str(uuid.uuid4())
    vs = VectorStore.get_instance()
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

    # Don't return raw embedding in classify response (too large)
    result.pop("embedding", None)
    result["image_id"] = image_id
    result["filename"] = file.filename
    return result
