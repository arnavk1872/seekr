'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import BubbleMenu from '@/components/BubbleMenu';

export default function Transcript() {
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const router = useRouter();

  const handleIngest = () => {
    if (!youtubeUrl.trim()) {
      alert('Please enter a valid YouTube URL');
      return;
    }
    
    // Redirect to view page with the video URL
    router.push(`/view?url=${encodeURIComponent(youtubeUrl)}`);
  };

  const items = [
    {
      label: 'Music',
      href: 'https://www.youtube.com/channel/UC-9-kyTW8ZkZNDHQJ6FgpwQ',
      ariaLabel: 'YouTube Music',
      rotation: -8,
      hoverStyles: { bgColor: '#ff0000', textColor: '#ffffff' }
    },
    {
      label: 'Gaming',
      href: 'https://www.youtube.com/channel/UC-lHJZR3Gqxm24_Vd_AJ5Yw',
      ariaLabel: 'YouTube Gaming',
      rotation: 8,
      hoverStyles: { bgColor: '#00ff00', textColor: '#000000' }
    },
    {
      label: 'Education',
      href: 'https://www.youtube.com/results?search_query=education',
      ariaLabel: 'YouTube Education',
      rotation: 8,
      hoverStyles: { bgColor: '#0000ff', textColor: '#ffffff' }
    },
    {
      label: 'Entertainment',
      href: 'https://www.youtube.com/channel/UC-lHJZR3Gqxm24_Vd_AJ5Yw',
      ariaLabel: 'YouTube Entertainment',
      rotation: 8,
      hoverStyles: { bgColor: '#ff00ff', textColor: '#ffffff' }
    },
    {
      label: 'Sports',
      href: 'https://www.youtube.com/results?search_query=sports',
      ariaLabel: 'YouTube Sports',
      rotation: -8,
      hoverStyles: { bgColor: '#ffff00', textColor: '#000000' }
    },
    {
      label: 'Technology',
      href: 'https://www.youtube.com/results?search_query=technology',
      ariaLabel: 'YouTube Technology',
      rotation: 8,
      hoverStyles: { bgColor: '#ff6600', textColor: '#ffffff' }
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 font-poppins">
      <BubbleMenu
        logo={<span style={{ fontWeight: 700 }}>RB</span>}
        items={items}
        menuAriaLabel="Toggle navigation"
        menuBg="#ffffff"
        menuContentColor="#111111"
        useFixedPosition={false}
        animationEase="back.out(1.5)"
        animationDuration={0.5}
        staggerDelay={0.12}
      />

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* YouTube URL Input */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 p-8 mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Start with a YouTube Video</h2>
            <p className="text-gray-600">Enter a YouTube URL to begin analyzing and asking questions</p>
          </div>
          <div className="flex gap-4 max-w-2xl mx-auto">
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 px-6 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-lg placeholder-gray-400"
            />
            <button
              onClick={handleIngest}
              disabled={!youtubeUrl.trim()}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold text-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Analyze Video
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
