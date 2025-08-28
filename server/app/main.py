from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import List, Dict, Any
import os
from dotenv import load_dotenv
import openai

from .youtube import fetch_transcript
from .utils import chunk_text

# Load environment variables
load_dotenv()

app = FastAPI(title="QA Backend", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize sentence transformers and Qdrant
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct, Filter, FieldCondition, MatchValue

# Initialize models and client
model = SentenceTransformer('BAAI/bge-small-en-v1.5')
qdrant_client = QdrantClient(
    url=os.getenv("QDRANT_URL", "http://localhost:6333"),
    api_key=os.getenv("QDRANT_API_KEY")
)

# Initialize OpenAI
from openai import OpenAI
openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
openai_model = os.getenv("OPENAI_MODEL", "gpt-3.5-turbo")

# Ensure collection exists
try:
    qdrant_client.get_collection("video_segments")
    # Collection exists, ensure index exists
    try:
        qdrant_client.get_payload_index("video_segments", "video_id")
    except:
        # Index doesn't exist, create it
        qdrant_client.create_payload_index(
            collection_name="video_segments",
            field_name="video_id",
            field_schema="keyword"
        )
except:
    # Collection doesn't exist, create it with index
    qdrant_client.create_collection(
        collection_name="video_segments",
        vectors_config=VectorParams(size=384, distance=Distance.COSINE)
    )
    
    # Create index on video_id for filtering
    qdrant_client.create_payload_index(
        collection_name="video_segments",
        field_name="video_id",
        field_schema="keyword"
    )

class IngestRequest(BaseModel):
    videoId: str

class AskRequest(BaseModel):
    videoId: str
    q: str
    currentSec: float  # Accept float input
    
    @field_validator('currentSec', mode='before')
    @classmethod
    def convert_to_int(cls, v):
        if isinstance(v, (int, float)):
            return int(v)
        raise ValueError('currentSec must be a number')

@app.get("/health")
async def health_check():
    return {"ok": True}

@app.post("/ingest")
async def ingest_video(request: IngestRequest):
    try:
        # Fetch transcript
        transcript = await fetch_transcript(request.videoId)
        if not transcript:
            raise HTTPException(status_code=404, detail="Transcript not found")
        
        # Extract text and language
        text_segments = [seg.text for seg in transcript]
        full_text = " ".join(text_segments)
        lang = "en"  # Default language, can be enhanced later
        
        # Chunk text with 300 char windows and 30% overlap
        chunks = chunk_text(full_text, chunk_size=300, overlap=0.3)
        
        # Generate embeddings
        embeddings = model.encode(chunks)
        
        # Prepare points for Qdrant
        points = []
        for i, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
            points.append(PointStruct(
                id=i,  # Use integer ID instead of string
                vector=embedding.tolist(),
                payload={
                    "video_id": request.videoId,
                    "text": chunk,
                    "chunk_index": i,
                    "lang": lang
                }
            ))
        
        # Upsert to Qdrant
        qdrant_client.upsert(
            collection_name="video_segments",
            points=points
        )
        
        return {
            "ok": True,
            "segments": len(chunks),
            "lang": lang
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ask")
async def ask_question(request: AskRequest):
    try:
        # Get question embedding
        question_embedding = model.encode([request.q])[0]
        
        # Search Qdrant for relevant chunks
        search_results = qdrant_client.search(
            collection_name="video_segments",
            query_vector=question_embedding.tolist(),
            query_filter=Filter(
                must=[
                    FieldCondition(key="video_id", match=MatchValue(value=request.videoId))
                ]
            ),
            limit=10,
            with_payload=True
        )
        
        # Get transcript for time mapping
        transcript = await fetch_transcript(request.videoId)
        if not transcript:
            raise HTTPException(status_code=404, detail="Transcript not found")
        
        # Build context with time proximity boost
        context_lines = []
        links = []
        
        for result in search_results:
            chunk_index = result.payload.get("chunk_index", 0)
            text = result.payload.get("text", "")
            score = result.score
            
            # Find approximate time for this chunk
            # Simple mapping: assume chunks are roughly equal time distribution
            total_chunks = len(search_results)
            if total_chunks > 0:
                time_ratio = chunk_index / total_chunks
                estimated_sec = int(time_ratio * len(transcript) * 10)  # Rough estimate
                
                # Time proximity boost: closer to currentSec gets higher priority
                time_diff = abs(estimated_sec - request.currentSec)
                time_boost = max(0, 1.0 - (time_diff / 300))  # Boost within 5 minutes
                adjusted_score = score * (1 + time_boost * 0.5)
                
                # Format time as MM:SS
                minutes = estimated_sec // 60
                seconds = estimated_sec % 60
                time_str = f"{minutes:02d}:{seconds:02d}"
                
                context_lines.append(f"[- {time_str}] {text}")
                links.append({
                    "sec": estimated_sec,
                    "url": f"https://youtube.com/watch?v={request.videoId}&t={estimated_sec}"
                })
        
        # Sort by adjusted score and take top 5
        context_lines = context_lines[:5]
        links = links[:5]
        
        # Build prompt
        context_text = "\n".join(context_lines)
        prompt = f"""Based on the following context from a YouTube video, answer this question: {request.q}

Context:
{context_text}

Answer the question using only the information provided in the context. If the context doesn't contain enough information to answer the question, say so. Format your response in markdown."""

        # Call OpenAI API
        response = openai_client.chat.completions.create(
            model=openai_model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant that answers questions based on video transcripts."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=500,
            temperature=0.7
        )
        
        answer = response.choices[0].message.content
        
        return {
            "markdown": answer,
            "links": links
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
