# Utility functions and helpers
import re
from typing import Any, Dict, List

def clean_text(text: str) -> str:
    """Clean and normalize text input"""
    return re.sub(r'\s+', ' ', text.strip())

def chunk_text(text: str, chunk_size: int = 1000, overlap: float = 0.0) -> List[str]:
    """Split text into chunks of specified size with optional overlap"""
    if overlap < 0 or overlap >= 1:
        raise ValueError("Overlap must be between 0 and 1")
    
    words = text.split()
    chunks = []
    current_chunk = []
    current_size = 0
    overlap_size = int(chunk_size * overlap)
    
    for word in words:
        if current_size + len(word) + 1 > chunk_size:
            chunks.append(' '.join(current_chunk))
            # Start new chunk with overlap
            if overlap_size > 0 and current_chunk:
                # Keep last few words for overlap
                overlap_words = []
                overlap_chars = 0
                for w in reversed(current_chunk):
                    if overlap_chars + len(w) + 1 <= overlap_size:
                        overlap_words.insert(0, w)
                        overlap_chars += len(w) + 1
                    else:
                        break
                current_chunk = overlap_words
                current_size = overlap_chars
            else:
                current_chunk = []
                current_size = 0
            
            current_chunk.append(word)
            current_size += len(word)
        else:
            current_chunk.append(word)
            current_size += len(word) + 1
    
    if current_chunk:
        chunks.append(' '.join(current_chunk))
    
    return chunks

# Add your utility functions here
