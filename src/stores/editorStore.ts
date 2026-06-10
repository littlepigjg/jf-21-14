import { create } from 'zustand';
import type { Frame, Caption, CropConfig, ExportConfig, Scene, FrameSimilarity, SceneDetectionOptions } from '@/types';
import { generateId, cloneImageData, createBlankImageData } from '@/utils/imageUtils';
import { detectScenes } from '@/utils/sceneDetector';

interface EditorStore {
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
  showImportDialog: boolean;
  showExportDialog: boolean;
  scenes: Scene[];
  frameSimilarities: FrameSimilarity[];
  selectedSceneId: string | null;
  sceneFilterEnabled: boolean;
  isDetectingScenes: boolean;
  sceneDetectionProgress: number;
  sceneThreshold: number;

  setFrames: (frames: Frame[]) => void;
  setSelectedFrameIndex: (index: number) => void;
  setCurrentFrameIndex: (index: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setPlaybackSpeed: (speed: number) => void;
  setShowImportDialog: (show: boolean) => void;
  setShowExportDialog: (show: boolean) => void;

  addFrame: (imageData?: ImageData, afterIndex?: number) => void;
  deleteFrame: (index: number) => void;
  duplicateFrame: (index: number) => void;
  moveFrame: (fromIndex: number, toIndex: number) => void;
  setFrameDelay: (index: number, delay: number) => void;
  setAllFrameDelays: (delay: number) => void;

  addCaption: (caption?: Partial<Caption>) => void;
  updateCaption: (id: string, updates: Partial<Caption>) => void;
  deleteCaption: (id: string) => void;

  setCrop: (crop: Partial<CropConfig>) => void;
  setExportConfig: (config: Partial<ExportConfig>) => void;

  runSceneDetection: (options?: SceneDetectionOptions) => Promise<void>;
  setScenes: (scenes: Scene[], similarities: FrameSimilarity[]) => void;
  setSelectedSceneId: (id: string | null) => void;
  setSceneFilterEnabled: (enabled: boolean) => void;
  setSceneThreshold: (threshold: number) => void;
  updateSceneLabel: (id: string, label: string) => void;
  clearScenes: () => void;

  selectFramesInScene: (sceneId: string) => number[];
  deleteSceneFrames: (sceneId: string) => void;
  setSceneFramesDelay: (sceneId: string, delay: number) => void;

  clearAll: () => void;
}

const defaultCrop: CropConfig = {
  enabled: false,
  x: 0,
  y: 0,
  width: 0,
  height: 0,
};

const defaultExportConfig: ExportConfig = {
  colors: 256,
  quality: 80,
  fps: 15,
  dither: true,
  repeat: 0,
  width: 0,
  height: 0,
};

export const useEditorStore = create<EditorStore>((set, get) => ({
  frames: [],
  selectedFrameIndex: -1,
  captions: [],
  crop: defaultCrop,
  exportConfig: defaultExportConfig,
  isPlaying: false,
  playbackSpeed: 1,
  currentFrameIndex: 0,
  canvasWidth: 640,
  canvasHeight: 480,
  showImportDialog: false,
  showExportDialog: false,
  scenes: [],
  frameSimilarities: [],
  selectedSceneId: null,
  sceneFilterEnabled: false,
  isDetectingScenes: false,
  sceneDetectionProgress: 0,
  sceneThreshold: 0.35,

  setFrames: (frames) => {
    if (frames.length > 0) {
      const firstFrame = frames[0];
      const exportCfg = get().exportConfig;
      set({
        frames,
        selectedFrameIndex: 0,
        currentFrameIndex: 0,
        canvasWidth: firstFrame.width,
        canvasHeight: firstFrame.height,
        crop: {
          ...get().crop,
          width: firstFrame.width,
          height: firstFrame.height,
        },
        exportConfig: {
          ...exportCfg,
          width: exportCfg.width || firstFrame.width,
          height: exportCfg.height || firstFrame.height,
        },
        scenes: [],
        frameSimilarities: [],
        selectedSceneId: null,
      });
    } else {
      set({
        frames,
        selectedFrameIndex: -1,
        currentFrameIndex: 0,
        scenes: [],
        frameSimilarities: [],
        selectedSceneId: null,
      });
    }
  },

  setSelectedFrameIndex: (index) => set({ selectedFrameIndex: index }),
  setCurrentFrameIndex: (index) => set({ currentFrameIndex: index }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setShowImportDialog: (show) => set({ showImportDialog: show }),
  setShowExportDialog: (show) => set({ showExportDialog: show }),

  addFrame: (imageData, afterIndex) => {
    const state = get();
    const width = state.canvasWidth;
    const height = state.canvasHeight;
    const newFrame: Frame = {
      id: generateId(),
      imageData: imageData || createBlankImageData(width, height),
      delay: 100,
      width,
      height,
      disposalMethod: 2,
    };

    const newFrames = [...state.frames];
    if (afterIndex !== undefined && afterIndex >= 0 && afterIndex < newFrames.length) {
      newFrames.splice(afterIndex + 1, 0, newFrame);
      set({ frames: newFrames, selectedFrameIndex: afterIndex + 1 });
    } else {
      newFrames.push(newFrame);
      set({ frames: newFrames, selectedFrameIndex: newFrames.length - 1 });
    }
  },

  deleteFrame: (index) => {
    const state = get();
    if (state.frames.length <= 1) {
      set({ frames: [], selectedFrameIndex: -1, currentFrameIndex: 0 });
      return;
    }
    const newFrames = state.frames.filter((_, i) => i !== index);
    const newSelected = index >= newFrames.length ? newFrames.length - 1 : index;
    set({
      frames: newFrames,
      selectedFrameIndex: newSelected,
      currentFrameIndex: Math.min(state.currentFrameIndex, newFrames.length - 1),
    });
  },

  duplicateFrame: (index) => {
    const state = get();
    const frame = state.frames[index];
    if (!frame) return;

    const newFrame: Frame = {
      ...frame,
      id: generateId(),
      imageData: cloneImageData(frame.imageData),
    };

    const newFrames = [...state.frames];
    newFrames.splice(index + 1, 0, newFrame);
    set({ frames: newFrames, selectedFrameIndex: index + 1 });
  },

  moveFrame: (fromIndex, toIndex) => {
    const state = get();
    if (fromIndex === toIndex) return;
    const newFrames = [...state.frames];
    const [removed] = newFrames.splice(fromIndex, 1);
    newFrames.splice(toIndex, 0, removed);
    set({ frames: newFrames, selectedFrameIndex: toIndex });
  },

  setFrameDelay: (index, delay) => {
    const state = get();
    const newFrames = [...state.frames];
    if (newFrames[index]) {
      newFrames[index] = { ...newFrames[index], delay: Math.max(10, delay) };
      set({ frames: newFrames });
    }
  },

  setAllFrameDelays: (delay) => {
    const state = get();
    const newFrames = state.frames.map((f) => ({ ...f, delay: Math.max(10, delay) }));
    set({ frames: newFrames });
  },

  addCaption: (caption) => {
    const state = get();
    const maxFrames = Math.max(0, state.frames.length - 1);
    const newCaption: Caption = {
      id: generateId(),
      text: caption?.text || '新字幕',
      frameRange: caption?.frameRange || [0, maxFrames],
      x: caption?.x ?? state.canvasWidth / 2,
      y: caption?.y ?? state.canvasHeight - 60,
      fontSize: caption?.fontSize || 32,
      fontFamily: caption?.fontFamily || 'Arial, sans-serif',
      color: caption?.color || '#FFFFFF',
      strokeColor: caption?.strokeColor || '#000000',
      strokeWidth: caption?.strokeWidth ?? 2,
      align: caption?.align || 'center',
    };
    set({ captions: [...state.captions, newCaption] });
  },

  updateCaption: (id, updates) => {
    const state = get();
    const newCaptions = state.captions.map((c) =>
      c.id === id ? { ...c, ...updates } : c
    );
    set({ captions: newCaptions });
  },

  deleteCaption: (id) => {
    const state = get();
    set({ captions: state.captions.filter((c) => c.id !== id) });
  },

  setCrop: (crop) => set({ crop: { ...get().crop, ...crop } }),
  setExportConfig: (config) => set({ exportConfig: { ...get().exportConfig, ...config } }),

  runSceneDetection: async (options) => {
    const state = get();
    if (state.frames.length === 0 || state.isDetectingScenes) return;

    set({ isDetectingScenes: true, sceneDetectionProgress: 0 });

    try {
      const threshold = options?.threshold ?? state.sceneThreshold;
      const result = await detectScenes(state.frames, {
        ...options,
        threshold,
        onProgress: (p) => {
          set({ sceneDetectionProgress: p });
          options?.onProgress?.(p);
        },
      });
      set({
        scenes: result.scenes,
        frameSimilarities: result.similarities,
        selectedSceneId: result.scenes.length > 0 ? result.scenes[0].id : null,
      });
    } finally {
      set({ isDetectingScenes: false, sceneDetectionProgress: 0 });
    }
  },

  setScenes: (scenes, similarities) => {
    set({
      scenes,
      frameSimilarities: similarities,
      selectedSceneId: scenes.length > 0 ? scenes[0].id : null,
    });
  },

  setSelectedSceneId: (id) => set({ selectedSceneId: id }),
  setSceneFilterEnabled: (enabled) => set({ sceneFilterEnabled: enabled }),
  setSceneThreshold: (threshold) => set({ sceneThreshold: threshold }),

  updateSceneLabel: (id, label) => {
    const state = get();
    const newScenes = state.scenes.map((s) =>
      s.id === id ? { ...s, label } : s
    );
    set({ scenes: newScenes });
  },

  clearScenes: () => {
    set({
      scenes: [],
      frameSimilarities: [],
      selectedSceneId: null,
      sceneFilterEnabled: false,
    });
  },

  selectFramesInScene: (sceneId) => {
    const state = get();
    const scene = state.scenes.find((s) => s.id === sceneId);
    if (!scene) return [];
    const indices: number[] = [];
    for (let i = scene.startFrameIndex; i <= scene.endFrameIndex; i++) {
      indices.push(i);
    }
    return indices;
  },

  deleteSceneFrames: (sceneId) => {
    const state = get();
    const scene = state.scenes.find((s) => s.id === sceneId);
    if (!scene || state.frames.length === 0) return;

    const indicesToDelete = new Set<number>();
    for (let i = scene.startFrameIndex; i <= scene.endFrameIndex; i++) {
      indicesToDelete.add(i);
    }

    const newFrames = state.frames.filter((_, i) => !indicesToDelete.has(i));
    const remainingScenes = state.scenes.filter((s) => s.id !== sceneId);

    if (newFrames.length === 0) {
      set({
        frames: [],
        selectedFrameIndex: -1,
        currentFrameIndex: 0,
        scenes: [],
        frameSimilarities: [],
        selectedSceneId: null,
      });
    } else {
      const deletedCount = scene.endFrameIndex - scene.startFrameIndex + 1;
      const adjustedScenes = remainingScenes.map((s) => {
        if (s.startFrameIndex > scene.endFrameIndex) {
          return {
            ...s,
            startFrameIndex: s.startFrameIndex - deletedCount,
            endFrameIndex: s.endFrameIndex - deletedCount,
          };
        }
        return s;
      });

      set({
        frames: newFrames,
        selectedFrameIndex: Math.min(scene.startFrameIndex, newFrames.length - 1),
        currentFrameIndex: Math.min(scene.startFrameIndex, newFrames.length - 1),
        scenes: adjustedScenes,
        selectedSceneId: adjustedScenes.length > 0 ? adjustedScenes[0].id : null,
      });
    }
  },

  setSceneFramesDelay: (sceneId, delay) => {
    const state = get();
    const scene = state.scenes.find((s) => s.id === sceneId);
    if (!scene) return;

    const newFrames = [...state.frames];
    for (let i = scene.startFrameIndex; i <= scene.endFrameIndex; i++) {
      if (newFrames[i]) {
        newFrames[i] = { ...newFrames[i], delay: Math.max(10, delay) };
      }
    }
    set({ frames: newFrames });
  },

  clearAll: () =>
    set({
      frames: [],
      selectedFrameIndex: -1,
      captions: [],
      crop: defaultCrop,
      isPlaying: false,
      currentFrameIndex: 0,
      showImportDialog: false,
      showExportDialog: false,
      scenes: [],
      frameSimilarities: [],
      selectedSceneId: null,
      sceneFilterEnabled: false,
      isDetectingScenes: false,
      sceneDetectionProgress: 0,
    }),
}));
