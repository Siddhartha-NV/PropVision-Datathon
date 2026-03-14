from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import images, search, listings
import os

app = FastAPI(
    title="PropVision Backend",
    description="Property listing image intelligence API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images as static files
os.makedirs("/app/uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")

app.include_router(images.router,   prefix="/api/images",   tags=["Images"])
app.include_router(search.router,   prefix="/api/search",   tags=["Search"])
app.include_router(listings.router, prefix="/api/listings", tags=["Listings"])

@app.get("/health")
async def health():
    return {"status": "ok", "service": "backend"}

@app.get("/")
async def root():
    return {"message": "PropVision API", "docs": "/docs"}
