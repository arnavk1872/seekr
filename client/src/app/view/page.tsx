'use client';

import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ingest, ask } from '@/lib/api';
import YouTubePlayer, { YouTubePlayerRef } from '@/components/YouTubePlayer';
import AskForm from '@/components/AskForm';

interface Answer {
  markdown: string;
  links: Array<{ sec: number; url: string }>;
}

export default function View() {
  const searchParams = useSearchParams();
  const youtubeUrl = searchParams.get('url') || '';
  const [videoId, setVideoId] = useState('');
  const [isIngesting, setIsIngesting] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const playerRef = useRef<YouTubePlayerRef>(null);

  const extractVideoId = (url: string): string | null => {
    const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  useEffect(() => {
    if (youtubeUrl) {
      const extractedId = extractVideoId(youtubeUrl);
      if (extractedId) {
        handleIngest(extractedId);
      }
    }
  }, [youtubeUrl]);

  const handleIngest = async (extractedId: string) => {
    setIsIngesting(true);
    try {
      await ingest(extractedId);
      setVideoId(extractedId);
      setAnswer(null);
    } catch (error) {
      console.error('Ingest failed:', error);
      alert('Failed to ingest video. Please try again.');
    } finally {
      setIsIngesting(false);
    }
  };

  const handleAsk = async (question: string) => {
    if (!videoId) return;

    setIsAsking(true);
    try {
      // Get current time from YouTube player
      const currentSec = playerRef.current?.getCurrentTime() || 0;
      const result = await ask({ videoId, q: question, currentSec });
      setAnswer(result);
    } catch (error) {
      console.error('Ask failed:', error);
      alert('Failed to get answer. Please try again.');
    } finally {
      setIsAsking(false);
    }
  };

  const handleSeekTo = (seconds: number) => {
    playerRef.current?.seekTo(seconds);
  };

  const renderMarkdownWithTimeButtons = (markdown: string) => {
    // Replace [MM:SS] patterns with clickable buttons
    const timeRegex = /\[(\d{2}):(\d{2})\]/g;
    const parts = markdown.split(timeRegex);
    
    const result = [];
    for (let i = 0; i < parts.length; i += 3) {
      if (i + 2 < parts.length) {
        result.push(parts[i]); // Text before time
        const minutes = parseInt(parts[i + 1]);
        const seconds = parseInt(parts[i + 2]);
        const totalSeconds = minutes * 60 + seconds;
        
        result.push(
          <button
            key={`time-${i}`}
            onClick={() => handleSeekTo(totalSeconds)}
            className="inline-block px-3 py-1.5 mx-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg text-sm font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
          >
            [{parts[i + 1]}:{parts[i + 2]}]
          </button>
        );
        result.push(parts[i + 3] || ''); // Text after time
      } else {
        result.push(parts[i]); // Last text part
      }
    }
    
    return result;
  };

  if (!youtubeUrl) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 font-poppins flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-gray-800 mb-4">No Video URL Provided</h1>
          <p className="text-gray-600">Please go back to the transcript page and enter a YouTube URL.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 font-poppins">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left Column - Video Player */}
          <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Video Player</h2>
            </div>
            {videoId ? (
              <div className="rounded-xl overflow-hidden shadow-lg">
                <YouTubePlayer ref={playerRef} videoId={videoId} />
              </div>
            ) : (
              <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                <div className="text-center">
                  {isIngesting ? (
                    <>
                      <svg className="animate-spin w-16 h-16 text-gray-400 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <p className="text-gray-500 font-medium">Processing video...</p>
                    </>
                  ) : (
                    <>
                      <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-gray-500 font-medium">Processing video...</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Q&A Panel */}
          <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Ask Questions</h2>
            </div>
            
            {videoId ? (
              <>
                <AskForm onAsk={handleAsk} />
                
                {/* Answer Display */}
                {isAsking && (
                  <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                    <div className="flex items-center gap-3">
                      <svg className="animate-spin h-6 w-6 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="text-blue-700 font-medium text-lg">Analyzing video content...</span>
                    </div>
                  </div>
                )}
                
                {answer && (
                  <div className="mt-6 bg-white/50 rounded-xl p-6 border border-gray-200/50">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Answer
                    </h3>
                    <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
                      {renderMarkdownWithTimeButtons(answer.markdown)}
                    </div>
                    
                    {answer.links.length > 0 && (
                      <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg border border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Related Timestamps
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {answer.links.map((link, index) => (
                            <button
                              key={index}
                              onClick={() => handleSeekTo(link.sec)}
                              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg text-sm font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                            >
                              {Math.floor(link.sec / 60)}:{(link.sec % 60).toString().padStart(2, '0')}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-gray-500 font-medium text-lg">Video is being processed...</p>
                <p className="text-gray-400 text-sm mt-2">Please wait while we analyze the video content</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
