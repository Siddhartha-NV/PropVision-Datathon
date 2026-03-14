FROM python:3.10-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    git curl libgl1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download CLIP model at build time (saves time at runtime)
RUN python -c "import clip; clip.load('ViT-B/32')"

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001", "--reload"]
