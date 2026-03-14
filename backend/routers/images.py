from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
import httpx
import os
import uuid
import aiofiles

router = APIRouter()
AI_URL = os.getenv("AI_SERVICE_URL", "http://ai:8001")
UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


async def save_file(file: UploadFile) -> str:
    ext = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    path = os.path.join(UPLOAD_DIR, filename)
    async with aiofiles.open(path, "wb") as f:
        content = await file.read()
        await f.write(content)
    return filename, content


@router.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):
    """Upload + analyze a single image. Saves file, returns AI analysis."""
    filename, content = await save_file(file)

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            f"{AI_URL}/classify/image",
            files={"file": (filename, content, file.content_type)}
        )
        if resp.status_code != 200:
            raise HTTPException(502, f"AI service error: {resp.text}")
        analysis = resp.json()

    analysis["image_url"] = f"/uploads/{filename}"
    analysis["local_filename"] = filename
    return analysis


@router.post("/batch")
async def batch_analyze(files: List[UploadFile] = File(...)):
    """Upload + analyze multiple images. Returns quality-ranked results."""
    saved = []
    for file in files:
        filename, content = await save_file(file)
        saved.append((filename, content, file.content_type))

    file_tuples = [
        ("files", (fn, c, ct)) for fn, c, ct in saved
    ]

    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(f"{AI_URL}/batch/analyze", files=file_tuples)
        if resp.status_code != 200:
            raise HTTPException(502, f"AI service error: {resp.text}")
        batch_result = resp.json()

    # Attach image URLs to each result
    for result, (fn, _, _) in zip(batch_result["results"], saved):
        result["image_url"] = f"/uploads/{fn}"

    return batch_result
