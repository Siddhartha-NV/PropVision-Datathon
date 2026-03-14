# PropVision 🏠
### AI-Powered Property Image Intelligence Platform

> Autonomous CLIP-based visual AI that classifies room types, detects design styles,
> quality-grades listing images, and enables natural language semantic search —
> all without any human labelling.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                  Browser                        │
│         http://localhost:3000                   │
└──────────────────┬──────────────────────────────┘
                   │ REST API calls
┌──────────────────▼──────────────────────────────┐
│            Backend  :8000   (FastAPI)           │
│   /api/images   /api/search   /api/listings     │
└────────┬────────────────────────────────────────┘
         │ internal Docker network
┌────────▼────────────────────────────────────────┐
│              AI Service  :8001  (FastAPI)        │
│   CLIP ViT-B/32  |  FAISS vector store          │
│   /classify  /search  /batch                    │
└─────────────────────────────────────────────────┘
```

---

## 🚀 Setup — From Zero to Running in 3 Commands

### Step 1 — Prerequisites (install once)

| Tool | Download | Why |
|------|----------|-----|
| **Docker Desktop** | https://docker.com/products/docker-desktop | Runs everything |
| **Git** | https://git-scm.com | Clone the repo |

That's all. No Python, no Node, no pip. Docker handles everything.

---

### Step 2 — Clone & Configure

```bash
# Clone the repo
git clone https://github.com/YOUR_ORG/propvision.git
cd propvision

# Create environment file
cp .env.example .env
# Open .env — only needed if using GPT-4V fallback (optional)
```

---

### Step 3 — Build & Launch

```bash
docker compose up --build
```

**First run:** takes 5–8 minutes (downloads CLIP model ~350MB, installs dependencies).
**Every run after:** takes ~20 seconds.

---

### Step 4 — Open in Browser

| Service | URL | What it is |
|---------|-----|------------|
| **Frontend App** | http://localhost:3000 | The main UI |
| **Backend API Docs** | http://localhost:8000/docs | Auto-generated Swagger UI |
| **AI Service Docs** | http://localhost:8001/docs | CLIP endpoints |

---

## 📁 Project Structure

```
propvision/
├── docker-compose.yml         ← Start everything from here
├── .env.example               ← Copy to .env
│
├── ai/                        ← Member A: CLIP + FAISS
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py                ← FastAPI entry
│   ├── services/
│   │   ├── clip_service.py    ← Core AI: classify + embed + score
│   │   └── vector_store.py    ← FAISS semantic search
│   └── routers/
│       ├── classify.py        ← POST /classify/image
│       ├── search.py          ← POST /search/semantic
│       └── batch.py           ← POST /batch/analyze
│
├── backend/                   ← Member B: API Gateway
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py
│   └── routers/
│       ├── images.py          ← Upload + proxy to AI
│       ├── search.py          ← Search proxy
│       └── listings.py        ← Listing management
│
└── frontend/                  ← Members C & D: Next.js UI
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx        ← Main page
        │   └── globals.css
        ├── components/
        │   ├── UploadZone.tsx  ← Drag & drop
        │   ├── ResultCard.tsx  ← Single image analysis
        │   ├── BatchResults.tsx← Multi-image ranked view
        │   ├── SearchBar.tsx   ← Semantic search input
        │   ├── SearchResults.tsx
        │   └── StatsBar.tsx    ← Live index stats
        └── lib/
            └── api.ts          ← All API calls
```

---

## 🧑‍💻 Daily Team Workflow

### Starting work each day
```bash
git pull origin main          # get latest code
docker compose up             # start all services
```

### If a teammate changed dependencies
```bash
docker compose up --build     # rebuilds affected containers
```

### Stopping
```bash
docker compose down           # stops all containers (data preserved)
docker compose down -v        # stops + wipes volumes (fresh start)
```

### Checking logs if something breaks
```bash
docker compose logs ai        # AI service logs
docker compose logs backend   # Backend logs
docker compose logs frontend  # Frontend logs
docker compose logs -f        # Follow all logs live
```

---

## 🌿 Git Workflow

```bash
# Never push directly to main
git checkout -b feature/your-name-feature

# Work, commit often
git add .
git commit -m "feat: add quality score bar chart"

# Push your branch
git push origin feature/your-name-feature

# Open a Pull Request on GitHub → teammate reviews → merge
```

### Branch naming
- `feature/memberA-clip-styles`
- `feature/memberB-batch-endpoint`
- `feature/memberC-search-ui`
- `feature/memberD-dashboard`

---

## 🔌 API Reference

### Analyze a single image
```bash
curl -X POST http://localhost:8000/api/images/analyze \
  -F "file=@/path/to/room.jpg"
```
Returns:
```json
{
  "room_type": "living room",
  "room_confidence": 0.847,
  "design_style": "modern minimalist",
  "quality_score": 8.2,
  "listing_grade": "A",
  "condition": "well maintained clean",
  "lighting": "bright and well lit",
  "image_url": "/uploads/uuid.jpg"
}
```

### Batch analyze (multiple images)
```bash
curl -X POST http://localhost:8000/api/images/batch \
  -F "files=@room1.jpg" -F "files=@room2.jpg" -F "files=@room3.jpg"
```
Returns quality-ranked array + best image recommendation.

### Semantic search
```bash
curl -X POST http://localhost:8000/api/search/ \
  -H "Content-Type: application/json" \
  -d '{"query": "bright Scandinavian kitchen", "top_k": 5}'
```

---

## 🎤 Presentation Demo Script (5 minutes)

### Minute 1 — Problem
> "Property platforms receive thousands of room images daily.
> Current systems use static filters — bedroom/kitchen/bathroom.
> They can't detect 'Scandinavian vs Industrial', can't spot clutter,
> can't find images by what a buyer actually wants to see."

### Minute 2 — Solution Architecture
> "PropVision adds an autonomous AI layer using CLIP — a Vision Transformer
> trained on 400 million image-text pairs. It understands both visual
> features AND language, so we can match natural language queries
> to images with zero manual labelling."

### Minute 3 — Live Demo: Single Image
- Open http://localhost:3000
- Drag a bedroom photo onto the upload zone
- Show: room type, design style, quality score 8.2/10, Grade A
- "This happens in under 2 seconds. No labels written by humans."

### Minute 4 — Live Demo: Batch + Search
- Drop 6–8 mixed room images
- Show ranking — best image auto-identified
- Switch to Search tab
- Type: "bright Scandinavian kitchen"
- Show: correct images surface instantly with similarity scores
- Try: "cluttered dark room" — show contrast in results

### Minute 5 — Impact & Technical Edge
> "This replaces a pipeline that would take a human team weeks.
> Our system processes and indexes an image in ~1.5 seconds.
> The FAISS vector store scales to millions of images.
> At production scale, this reduces search friction by eliminating
> the gap between what buyers want and what current filters can express."

---

## 🐛 Troubleshooting

**Port already in use?**
```bash
docker compose down
# or kill the process using the port:
lsof -i :3000   # find PID
kill -9 PID
```

**AI service takes too long to start?**
It's downloading the CLIP model (~350MB) on first build. Wait for:
`✅ CLIP model loaded and ready` in logs.

**"Connection refused" on frontend?**
Backend might still be starting. Wait 30 seconds and refresh.
Check: `docker compose logs backend`

**Images not showing after upload?**
Make sure the backend `/uploads` volume is mounted correctly.
Try: `docker compose down && docker compose up --build`

**Out of memory error?**
CLIP on CPU needs ~2GB RAM. Close other apps.
Docker Desktop → Settings → Resources → Memory: set to 4GB+

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| AI Model | CLIP ViT-B/32 (OpenAI) | Vision-language understanding, zero-shot |
| Vector Search | FAISS (Meta) | Millisecond similarity search at scale |
| AI Service | FastAPI + Python 3.10 | Fast async, auto Swagger docs |
| Backend | FastAPI | Thin proxy + file handling |
| Frontend | Next.js 14 + TypeScript | React SSR, fast dev experience |
| Styling | Tailwind CSS | Utility-first, rapid UI |
| Containerisation | Docker + Docker Compose | Zero dependency conflicts |

---

*Built for [Hackathon Name] · Team of 4 · PropVision v1.0*
