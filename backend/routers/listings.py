from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import uuid

router = APIRouter()

# In-memory listing store (sufficient for hackathon demo)
listings_db = {}


class Listing(BaseModel):
    title: str
    address: str
    price: str
    image_ids: List[str] = []


@router.post("/")
async def create_listing(listing: Listing):
    lid = str(uuid.uuid4())
    listings_db[lid] = {"id": lid, **listing.model_dump()}
    return listings_db[lid]


@router.get("/")
async def get_listings():
    return {"listings": list(listings_db.values()), "total": len(listings_db)}


@router.get("/{listing_id}")
async def get_listing(listing_id: str):
    if listing_id not in listings_db:
        from fastapi import HTTPException
        raise HTTPException(404, "Listing not found")
    return listings_db[listing_id]
