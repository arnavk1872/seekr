# YouTube API integration and video processing
from typing import Dict, Any, Optional, List
from youtube_transcript_api import YouTubeTranscriptApi

class YouTubeProcessor:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key
    
    async def extract_video_info(self, video_id: str) -> Dict[str, Any]:
        # Implement video info extraction
        pass
    
    async def download_transcript(self, video_id: str) -> str:
        # Implement transcript download
        pass

async def fetch_transcript(video_id: str) -> List[Dict[str, Any]]:
    """
    Fetch transcript from YouTube video using youtube-transcript-api
    
    Args:
        video_id: YouTube video ID
        
    Returns:
        List of transcript segments with start, end, text, and lang
        Returns empty list on error
    """
    try:
        # Try to get transcript with language fallbacks
        transcript_list = YouTubeTranscriptApi().fetch(video_id, languages=['en', 'en-US', 'en-GB'])
        return transcript_list
    except Exception as e:
        # Log error if needed
        print(f"Error fetching transcript for video {video_id}: {e}")
        return []

# Add your YouTube-related functions here
