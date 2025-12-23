
export enum ScenePhase {
  TREE = 'tree',
  BLOOMING = 'blooming',
  NEBULA = 'nebula',
  COLLAPSING = 'collapsing'
}

export enum GestureType {
  NONE = 'none',
  OPEN_PALM = 'open_palm',
  CLOSED_FIST = 'closed_fist'
}

export interface AppState {
  phase: ScenePhase;
  gesture: GestureType;
  setPhase: (phase: ScenePhase) => void;
  setGesture: (gesture: GestureType) => void;
  targetPhotoId: number | null;
  setTargetPhotoId: (id: number | null) => void;
  cameraReady: boolean;
  setCameraReady: (ready: boolean) => void;
  cameraActive: boolean;
  setCameraActive: (active: boolean) => void;
}
