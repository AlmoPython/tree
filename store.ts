
import { create } from 'zustand';
import { AppState, ScenePhase, GestureType } from './types';

export const useStore = create<AppState>((set) => ({
  phase: ScenePhase.TREE,
  gesture: GestureType.NONE,
  targetPhotoId: null,
  cameraReady: false,
  cameraActive: false,
  setPhase: (phase) => set({ phase }),
  setGesture: (gesture) => set({ gesture }),
  setTargetPhotoId: (targetPhotoId) => set({ targetPhotoId }),
  setCameraReady: (cameraReady) => set({ cameraReady }),
  setCameraActive: (cameraActive) => set({ cameraActive }),
}));
