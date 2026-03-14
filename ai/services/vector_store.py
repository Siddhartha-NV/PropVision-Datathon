"""
VectorStore — FAISS-backed semantic image search
Stores image embeddings + metadata in memory.
In production, persist to disk with faiss.write_index()
"""

import faiss
import numpy as np
from typing import List, Dict, Any
import json

EMBEDDING_DIM = 512  # CLIP ViT-B/32 output dimension


class VectorStore:
    _instance = None

    @classmethod
    def get_instance(cls) -> "VectorStore":
        if cls._instance is None:
            cls._instance = VectorStore()
        return cls._instance

    def __init__(self):
        # Inner-product index (works as cosine similarity on normalised vectors)
        self.index = faiss.IndexFlatIP(EMBEDDING_DIM)
        self.metadata: List[Dict[str, Any]] = []
        print("✅ FAISS VectorStore initialised")

    def add(self, embedding: List[float], metadata: Dict[str, Any]) -> int:
        vec = np.array(embedding, dtype=np.float32).reshape(1, -1)
        # Normalise for cosine similarity
        faiss.normalize_L2(vec)
        self.index.add(vec)
        idx = len(self.metadata)
        self.metadata.append(metadata)
        return idx

    def search(self, query_embedding: List[float], top_k: int = 10) -> List[Dict]:
        if self.index.ntotal == 0:
            return []

        q = np.array(query_embedding, dtype=np.float32).reshape(1, -1)
        faiss.normalize_L2(q)
        k = min(top_k, self.index.ntotal)
        scores, indices = self.index.search(q, k)

        results = []
        for score, idx in zip(scores[0], indices[0]):
            if idx >= 0:
                result = dict(self.metadata[idx])
                result["similarity_score"] = round(float(score), 4)
                results.append(result)
        return results

    def get_all(self) -> List[Dict]:
        return self.metadata

    def count(self) -> int:
        return self.index.ntotal

    def clear(self):
        self.index.reset()
        self.metadata.clear()
