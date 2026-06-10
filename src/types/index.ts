export interface Frame {
  id: string;
  imageData: ImageData;
  delay: number;
  width: number;
  height: number;
  disposalMethod: number;
}

export interface Caption {
  id: string;
  text: string;
  frameRange: [number, number];
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  align: 'left' | 'center' | 'right';
}

export interface CropConfig {
  enabled: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ExportConfig {
  colors: number;
  quality: number;
  fps: number;
  dither: boolean;
  repeat: number;
  width: number;
  height: number;
}

export interface Scene {
  id: string;
  startFrameIndex: number;
  endFrameIndex: number;
  averageSimilarity: number;
  dominantColor: string;
  label: string;
}

export interface FrameSimilarity {
  frameIndex: number;
  similarity: number;
  isSceneChange: boolean;
}

export interface SceneDetectionOptions {
  threshold?: number;
  minSceneFrames?: number;
  sampleSize?: number;
  onProgress?: (percent: number) => void;
}

export interface EditorState {
  frames: Frame[];
  selectedFrameIndex: number;
  captions: Caption[];
  crop: CropConfig;
  exportConfig: ExportConfig;
  isPlaying: boolean;
  playbackSpeed: number;
  currentFrameIndex: number;
  canvasWidth: number;
  canvasHeight: number;
  scenes: Scene[];
  frameSimilarities: FrameSimilarity[];
  selectedSceneId: string | null;
  sceneFilterEnabled: boolean;
  isDetectingScenes: boolean;
}
