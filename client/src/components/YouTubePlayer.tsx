'use client';

import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

interface YouTubePlayerProps {
  videoId: string;
}

export interface YouTubePlayerRef {
  getCurrentTime: () => number;
  seekTo: (seconds: number) => void;
}

const YouTubePlayer = forwardRef<YouTubePlayerRef, YouTubePlayerProps>(({ videoId }, ref) => {
  const playerRef = useRef<HTMLDivElement>(null);
  const playerInstanceRef = useRef<any>(null);
  const currentTimeRef = useRef<number>(0);

  useImperativeHandle(ref, () => ({
    getCurrentTime: () => currentTimeRef.current,
    seekTo: (seconds: number) => {
      if (playerInstanceRef.current) {
        playerInstanceRef.current.seekTo(seconds, true);
      }
    },
  }));

  useEffect(() => {
    // Load YouTube IFrame API
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    // Initialize player when API is ready
    const onYouTubeIframeAPIReady = () => {
      if (playerRef.current && videoId) {
        playerInstanceRef.current = new window.YT.Player(playerRef.current, {
          height: '360',
          width: '100%',
          videoId: videoId,
          playerVars: {
            autoplay: 0,
            controls: 1,
            modestbranding: 1,
            rel: 0,
          },
          events: {
            onReady: (event: any) => {
              console.log('YouTube player ready');
            },
            onStateChange: (event: any) => {
              // Update current time every second when playing
              if (event.data === window.YT.PlayerState.PLAYING) {
                const interval = setInterval(() => {
                  if (playerInstanceRef.current) {
                    currentTimeRef.current = playerInstanceRef.current.getCurrentTime();
                  }
                }, 1000);

                // Clean up interval when video stops
                const checkState = () => {
                  if (playerInstanceRef.current && 
                      playerInstanceRef.current.getPlayerState() !== window.YT.PlayerState.PLAYING) {
                    clearInterval(interval);
                  } else {
                    setTimeout(checkState, 1000);
                  }
                };
                checkState();
              }
            },
          },
        });
      }
    };

    // Check if API is already loaded
    if (window.YT && window.YT.Player) {
      onYouTubeIframeAPIReady();
    } else {
      // Wait for API to load
      window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;
    }

    return () => {
      if (playerInstanceRef.current) {
        playerInstanceRef.current.destroy();
      }
    };
  }, [videoId]);

  return (
    <div className="w-full">
      <div ref={playerRef} className="aspect-video bg-gray-200 rounded-lg" />
    </div>
  );
});

YouTubePlayer.displayName = 'YouTubePlayer';

export default YouTubePlayer;
