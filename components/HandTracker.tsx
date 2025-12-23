
import React, { useRef, useEffect, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { useStore } from '../store';
import { GestureType, ScenePhase } from '../types';

const HandTracker: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const [loading, setLoading] = useState(true);
  const { setGesture, cameraActive, setCameraActive, phase } = useStore();

  useEffect(() => {
    const initLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm"
      );
      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1
      });
      landmarkerRef.current = handLandmarker;
      setLoading(false);
    };
    initLandmarker();
  }, []);

  useEffect(() => {
    if (!cameraActive || !videoRef.current || !landmarkerRef.current) return;

    let animationFrameId: number;
    const predict = async () => {
      if (videoRef.current && landmarkerRef.current) {
        // Fix: Only run detection if the video dimensions are valid (> 0)
        // MediaPipe throws an error if called with a zero-dimension video source
        if (videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
          const results = landmarkerRef.current.detectForVideo(videoRef.current, performance.now());
          
          if (results.landmarks && results.landmarks.length > 0) {
            const landmarks = results.landmarks[0];
            
            // Simple gesture logic
            const wrist = landmarks[0];
            const middleTip = landmarks[12];
            const indexTip = landmarks[8];
            
            const distMiddle = Math.sqrt(Math.pow(middleTip.x - wrist.x, 2) + Math.pow(middleTip.y - wrist.y, 2));
            const distIndex = Math.sqrt(Math.pow(indexTip.x - wrist.x, 2) + Math.pow(indexTip.y - wrist.y, 2));
            
            if (distMiddle > 0.4 && distIndex > 0.4) {
               setGesture(GestureType.OPEN_PALM);
            } else if (distMiddle < 0.2) {
               setGesture(GestureType.CLOSED_FIST);
            } else {
               setGesture(GestureType.NONE);
            }
          } else {
            setGesture(GestureType.NONE);
          }
        }
      }
      animationFrameId = requestAnimationFrame(predict);
    };

    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          predict();
        };
      }
    }).catch(err => {
      console.error("Camera access denied or error:", err);
      setCameraActive(false);
    });

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraActive]);

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className={`w-48 h-36 rounded-2xl overflow-hidden border border-white/20 bg-black/40 backdrop-blur-md shadow-2xl transition-all duration-500 ${cameraActive ? 'opacity-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
        {loading && <div className="absolute inset-0 flex items-center justify-center text-white/50 text-xs">Loading AI...</div>}
        <video ref={videoRef} className="w-full h-full object-cover mirror" muted playsInline />
      </div>
      <button
        onClick={() => setCameraActive(!cameraActive)}
        className="mt-2 w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white text-xs font-semibold transition-all"
      >
        {cameraActive ? 'CLOSE CAMERA' : 'OPEN CAMERA'}
      </button>
    </div>
  );
};

export default HandTracker;
