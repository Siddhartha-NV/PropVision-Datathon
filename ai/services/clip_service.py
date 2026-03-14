"""
CLIPService — Core AI engine for PropVision
Uses OpenAI CLIP (ViT-B/32) for:
  1. Room type classification (zero-shot)
  2. Design style detection (zero-shot)
  3. Quality / condition scoring
  4. Semantic image embeddings for vector search
"""

import clip
import torch
import numpy as np
from PIL import Image
from typing import List, Tuple
import io

# ── Label Taxonomies ─────────────────────────────────────────────────────

ROOM_TYPES = [
    "bedroom", "living room", "kitchen", "bathroom",
    "dining room", "home office", "hallway", "balcony",
    "garden", "garage", "basement", "attic"
]

DESIGN_STYLES = [
    "modern minimalist", "Scandinavian", "industrial", "bohemian",
    "traditional classic", "rustic farmhouse", "mid-century modern",
    "art deco", "coastal beach style", "luxury contemporary",
    "Japanese zen", "eclectic maximalist"
]

CONDITION_LABELS = [
    "pristine and immaculate room",
    "well maintained clean room",
    "average condition room",
    "cluttered and messy room",
    "needs renovation or repair"
]

LIGHTING_LABELS = [
    "bright and well lit room with natural light",
    "adequately lit room",
    "dimly lit dark room"
]

SPATIAL_LABELS = [
    "spacious and open room",
    "medium sized room",
    "small compact room"
]


class CLIPService:
    _instance = None

    @classmethod
    def get_instance(cls) -> "CLIPService":
        if cls._instance is None:
            cls._instance = CLIPService()
        return cls._instance

    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading CLIP on {self.device}...")
        self.model, self.preprocess = clip.load("ViT-B/32", device=self.device)
        self.model.eval()

        # Pre-encode all text labels for speed
        self._room_feats    = self._encode_texts(ROOM_TYPES)
        self._style_feats   = self._encode_texts(DESIGN_STYLES)
        self._cond_feats    = self._encode_texts(CONDITION_LABELS)
        self._light_feats   = self._encode_texts(LIGHTING_LABELS)
        self._spatial_feats = self._encode_texts(SPATIAL_LABELS)

    def _encode_texts(self, texts: List[str]) -> torch.Tensor:
        tokens = clip.tokenize(texts).to(self.device)
        with torch.no_grad():
            feats = self.model.encode_text(tokens)
            feats /= feats.norm(dim=-1, keepdim=True)
        return feats

    def _load_image(self, image_bytes: bytes) -> torch.Tensor:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        return self.preprocess(image).unsqueeze(0).to(self.device)

    def _cosine_scores(self, img_feat: torch.Tensor, text_feats: torch.Tensor) -> np.ndarray:
        with torch.no_grad():
            logits = (img_feat @ text_feats.T).squeeze(0)
            probs = logits.softmax(dim=-1).cpu().numpy()
        return probs

    def encode_image(self, image_bytes: bytes) -> np.ndarray:
        """Return a 512-dim embedding vector for FAISS indexing."""
        img = self._load_image(image_bytes)
        with torch.no_grad():
            feat = self.model.encode_image(img)
            feat /= feat.norm(dim=-1, keepdim=True)
        return feat.cpu().numpy().flatten()

    def analyze(self, image_bytes: bytes) -> dict:
        """Full analysis: room type, style, condition, lighting, size, quality score."""
        img = self._load_image(image_bytes)

        with torch.no_grad():
            img_feat = self.model.encode_image(img)
            img_feat /= img_feat.norm(dim=-1, keepdim=True)

        room_scores    = self._cosine_scores(img_feat, self._room_feats)
        style_scores   = self._cosine_scores(img_feat, self._style_feats)
        cond_scores    = self._cosine_scores(img_feat, self._cond_feats)
        light_scores   = self._cosine_scores(img_feat, self._light_feats)
        spatial_scores = self._cosine_scores(img_feat, self._spatial_feats)

        # Top predictions
        room_idx  = int(np.argmax(room_scores))
        style_idx = int(np.argmax(style_scores))
        cond_idx  = int(np.argmax(cond_scores))
        light_idx = int(np.argmax(light_scores))
        size_idx  = int(np.argmax(spatial_scores))

        # Quality score (1–10):
        # Higher = better condition + better lighting + spacious
        condition_score = (4 - cond_idx) / 4        # 0=pristine → 1.0, 4=ruin → 0.0
        lighting_score  = (2 - light_idx) / 2        # 0=bright → 1.0
        style_conf      = float(style_scores[style_idx])
        quality = round(
            (condition_score * 0.45 + lighting_score * 0.35 + style_conf * 0.20) * 10,
            1
        )
        quality = max(1.0, min(10.0, quality))

        # Top 3 room types and styles for richer UI
        top3_rooms  = sorted(zip(ROOM_TYPES,    room_scores.tolist()),  key=lambda x: -x[1])[:3]
        top3_styles = sorted(zip(DESIGN_STYLES, style_scores.tolist()), key=lambda x: -x[1])[:3]

        return {
            "room_type":       ROOM_TYPES[room_idx],
            "room_confidence": round(float(room_scores[room_idx]), 3),
            "design_style":    DESIGN_STYLES[style_idx],
            "style_confidence":round(float(style_scores[style_idx]), 3),
            "condition":       CONDITION_LABELS[cond_idx].split(" room")[0],
            "condition_index": cond_idx,   # 0=best, 4=worst
            "lighting":        LIGHTING_LABELS[light_idx].split(" room")[0],
            "spatial_size":    SPATIAL_LABELS[size_idx].split(" room")[0],
            "quality_score":   quality,
            "top_rooms":       [{"label": r, "score": round(s, 3)} for r, s in top3_rooms],
            "top_styles":      [{"label": s, "score": round(sc, 3)} for s, sc in top3_styles],
            "listing_grade":   _grade(quality),
            "embedding":       img_feat.cpu().numpy().flatten().tolist()
        }

    def semantic_search(self, query: str, embeddings: List[np.ndarray], top_k: int = 10) -> List[Tuple[int, float]]:
        """Return (index, score) pairs for top_k images matching a text query."""
        tokens = clip.tokenize([query]).to(self.device)
        with torch.no_grad():
            q_feat = self.model.encode_text(tokens)
            q_feat /= q_feat.norm(dim=-1, keepdim=True)

        q_np = q_feat.cpu().numpy()
        scores = []
        for i, emb in enumerate(embeddings):
            emb_np = np.array(emb).reshape(1, -1)
            score = float(np.dot(q_np, emb_np.T).flatten()[0])
            scores.append((i, round(score, 4)))

        scores.sort(key=lambda x: -x[1])
        return scores[:top_k]


def _grade(score: float) -> str:
    if score >= 8.5: return "A+"
    if score >= 7.5: return "A"
    if score >= 6.5: return "B"
    if score >= 5.0: return "C"
    return "D"
