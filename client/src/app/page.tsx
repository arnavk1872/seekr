'use client';

import { useRouter } from 'next/navigation';
import Orb from '../components/Orb';

export default function Home() {
  const router = useRouter();

  const handleGetStartedClick = () => {
    router.push('/transcript');
  };

  return (
    <div className="relative min-h-screen w-full bg-gray-950 overflow-hidden">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 p-8 flex justify-between items-center z-20">
        <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-gray-800 bg-opacity-50 backdrop-blur-sm border border-gray-700">
          {/* Icon - using a simple placeholder for now */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
            />
          </svg>
          <span className="text-white text-lg font-semibold text-[25px] pr-2">Seekr</span>
        </div>
        
      </header>

      {/* Orb Component - Full Screen */}
      <div className="absolute inset-0 w-full h-full pointer-events-auto z-0">
        <Orb
          hoverIntensity={0.5}
          rotateOnHover={true}
          hue={0} // Blue hue
          forceHoverState={false}
        />
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-white text-center p-4 pointer-events-none">
      
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
        Ask questions while you watch YouTube.
        </h1>
        <h2 className="text-5xl md:text-2xl font-semibold mb-6 leading-tight">
        Paste a YouTube link, click Ingest, and get instant AI-powered answers with timestamped citations you can jump to.
        </h2>
        <div className="flex space-x-4">
          <button
            onClick={handleGetStartedClick}
            className="px-8 py-3 bg-white text-gray-900 font-semibold rounded-full shadow-lg hover:bg-gray-200 transition-colors cursor-pointer duration-200 text-[30px]"
          >
            Get Started
          </button>
          {/* <button className="px-8 py-3 bg-gray-800 bg-opacity-70 backdrop-blur-sm border border-gray-700 text-white font-semibold rounded-full text-[20px] shadow-lg hover:bg-gray-700 transition-colors duration-200">
            Learn More
          </button> */}
        </div>
      </div>

      {/* "Dem" text at bottom right */}
      <div className="absolute bottom-4 right-4 text-gray-500 text-sm z-20">
        Dem
      </div>
    </div>
  );
}
