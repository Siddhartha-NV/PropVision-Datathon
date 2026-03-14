from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import classify, search, batch
from services.clip_service import CLIPService

app = FastAPI(
    title="PropVision AI Service",
    description="CLIP-powered image classification, quality scoring and semantic search",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize CLIP once at startup — shared across all requests
@app.on_event("startup")
async def startup():
    CLIPService.get_instance()
    print("✅ CLIP model loaded and ready")

app.include_router(classify.router, prefix="/classify", tags=["Classification"])
app.include_router(search.router,   prefix="/search",   tags=["Search"])
app.include_router(batch.router,    prefix="/batch",    tags=["Batch"])

@app.get("/health")
async def health():
    return {"status": "ok", "model": "CLIP ViT-B/32"}
