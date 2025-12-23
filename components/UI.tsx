
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { GestureType, ScenePhase } from '../types';

const UI: React.FC = () => {
  const { gesture, phase, cameraActive } = useStore();
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const getGestureHint = () => {
    if (!cameraActive) return "Enable Camera for Hand Control";
    if (phase === ScenePhase.TREE) return "Open Palm to Bloom";
    if (phase === ScenePhase.NEBULA) return "Closed Fist to Reset / Open Palm to Swipe";
    return "";
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-40 flex flex-col justify-between p-8">
      {/* Header Info */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/20 backdrop-blur-lg border border-white/10 p-4 rounded-2xl shadow-xl">
          <div className="text-white/60 text-xs uppercase tracking-widest mb-1">Status</div>
          <div className="text-white font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            {phase.toUpperCase()} PHASE
          </div>
          <div className="mt-2 text-white/40 text-[10px] italic">
            {getGestureHint()}
          </div>
          {gesture !== GestureType.NONE && (
             <div className="mt-2 px-2 py-1 rounded bg-white/10 text-[10px] text-white self-start inline-block">
               DETECTION: {gesture.replace('_', ' ')}
             </div>
          )}
        </div>
      </div>

      {/* Main Title */}
      <div className={`text-center transition-all duration-1000 transform ${phase === ScenePhase.TREE ? 'scale-100 opacity-100' : 'scale-150 opacity-0'}`}>
        <h1 className="font-cursive text-7xl md:text-9xl text-amber-200 drop-shadow-[0_0_15px_rgba(251,191,36,0.6)]">
          Merry Christmas
        </h1>
      </div>

      {/* Footer Music Player */}
      <div className="flex justify-center pointer-events-auto">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-3 rounded-full flex items-center gap-4 shadow-2xl">
          <button 
            onClick={toggleMusic}
            className={`w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-all ${isPlaying ? 'animate-spin-slow' : ''}`}
          >
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {isPlaying ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              )}
            </svg>
          </button>
          <div className="flex flex-col">
            <span className="text-white/40 text-[10px] uppercase font-bold tracking-widest leading-none">Now Playing</span>
            <div className="overflow-hidden w-40">
              <span className="text-white text-xs font-semibold whitespace-nowrap inline-block animate-scroll">
                Merry Christmas Mr. Lawrence — Ryuichi Sakamoto
              </span>
            </div>
          </div>
          <audio ref={audioRef} src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" loop />
        </div>
      </div>

      <style>{`
        @keyframes scroll {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-scroll {
          animation: scroll 10s linear infinite;
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
};

export default UI;
