import type { Frame, Scene, FrameSimilarity, SceneDetectionOptions } from '@/types';
import { generateId, resizeImageData } from './imageUtils';

const DEFAULT_SAMPLE_SIZE = 16;
const DEFAULT_THRESHOLD = 0.35;
const DEFAULT_MIN_SCENE_FRAMES = 3;

function computeDifferenceHash(imageData: ImageData, sampleSize: number = DEFAULT_SAMPLE_SIZE): Uint8Array {
  const resized = resizeImageData(imageData, sampleSize + 1, sampleSize);
  const gray = new Uint8Array(sampleSize * sampleSize);
  const data = resized.data;

  for (let y = 0; y < sampleSize; y++) {
    for (let x = 0; x < sampleSize; x++) {
      const idx = (y * (sampleSize + 1) + x) * 4;
      const grayVal = data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114;
      const idx2 = (y * (sampleSize + 1) + x + 1) * 4;
      const grayVal2 = data[idx2] * 0.299 + data[idx2 + 1] * 0.587 + data[idx2 + 2] * 0.114;
      gray[y * sampleSize + x] = grayVal > grayVal2 ? 1 : 0;
    }
  }

  return gray;
}

function hammingDistance(hash1: Uint8Array, hash2: Uint8Array): number {
  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) {
      distance++;
    }
  }
  return distance;
}

function hashSimilarity(hash1: Uint8Array, hash2: Uint8Array): number {
  const distance = hammingDistance(hash1, hash2);
  return 1 - distance / hash1.length;
}

function computeColorHistogram(imageData: ImageData, bins: number = 16): Float32Array {
  const data = imageData.data;
  const totalPixels = imageData.width * imageData.height;
  const binSize = 256 / bins;
  const histSize = bins * bins * bins;
  const histogram = new Float32Array(histSize);

  for (let i = 0; i < data.length; i += 4) {
    const r = Math.min(bins - 1, Math.floor(data[i] / binSize));
    const g = Math.min(bins - 1, Math.floor(data[i + 1] / binSize));
    const b = Math.min(bins - 1, Math.floor(data[i + 2] / binSize));
    const idx = r * bins * bins + g * bins + b;
    histogram[idx]++;
  }

  for (let i = 0; i < histogram.length; i++) {
    histogram[i] /= totalPixels;
  }

  return histogram;
}

function histogramSimilarity(hist1: Float32Array, hist2: Float32Array): number {
  let intersection = 0;
  for (let i = 0; i < hist1.length; i++) {
    intersection += Math.min(hist1[i], hist2[i]);
  }
  return intersection;
}

function computeCombinedSimilarity(
  hashSim: number,
  histSim: number,
  hashWeight: number = 0.6,
  histWeight: number = 0.4
): number {
  return hashSim * hashWeight + histSim * histWeight;
}

export function getDominantColor(imageData: ImageData): string {
  const data = imageData.data;
  let r = 0, g = 0, b = 0;
  const sampleStep = Math.max(1, Math.floor(data.length / (4 * 1000)));
  let count = 0;

  for (let i = 0; i < data.length; i += 4 * sampleStep) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }

  r = Math.round(r / count);
  g = Math.round(g / count);
  b = Math.round(b / count);

  return `rgb(${r}, ${g}, ${b})`;
}

function rgbToHex(rgb: string): string {
  const match = rgb.match(/\d+/g);
  if (!match) return '#888888';
  const [r, g, b] = match.map(Number);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export interface DetectionResult {
  similarities: FrameSimilarity[];
  scenes: Scene[];
}

export async function detectScenes(
  frames: Frame[],
  options: SceneDetectionOptions = {}
): Promise<DetectionResult> {
  const {
    threshold = DEFAULT_THRESHOLD,
    minSceneFrames = DEFAULT_MIN_SCENE_FRAMES,
    sampleSize = DEFAULT_SAMPLE_SIZE,
    onProgress,
  } = options;

  if (frames.length < 2) {
    const scenes: Scene[] = frames.length > 0 ? [{
      id: generateId(),
      startFrameIndex: 0,
      endFrameIndex: frames.length - 1,
      averageSimilarity: 1,
      dominantColor: frames[0] ? rgbToHex(getDominantColor(frames[0].imageData)) : '#888888',
      label: '场景 1',
    }] : [];
    return { similarities: [], scenes };
  }

  const similarities: FrameSimilarity[] = [];
  const frameHashes: Uint8Array[] = [];
  const frameHistograms: Float32Array[] = [];

  for (let i = 0; i < frames.length; i++) {
    frameHashes.push(computeDifferenceHash(frames[i].imageData, sampleSize));
    frameHistograms.push(computeColorHistogram(frames[i].imageData, 8));
    if (onProgress && i % 5 === 0) {
      onProgress(Math.round((i / frames.length) * 40));
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }

  similarities.push({
    frameIndex: 0,
    similarity: 1,
    isSceneChange: true,
  });

  for (let i = 1; i < frames.length; i++) {
    const hashSim = hashSimilarity(frameHashes[i - 1], frameHashes[i]);
    const histSim = histogramSimilarity(frameHistograms[i - 1], frameHistograms[i]);
    const combined = computeCombinedSimilarity(hashSim, histSim);
    const isSceneChange = combined < threshold;

    similarities.push({
      frameIndex: i,
      similarity: combined,
      isSceneChange,
    });

    if (onProgress) {
      onProgress(40 + Math.round((i / frames.length) * 40));
    }
  }

  const sceneBoundaries: number[] = [];
  for (let i = 0; i < similarities.length; i++) {
    if (similarities[i].isSceneChange) {
      sceneBoundaries.push(i);
    }
  }

  if (sceneBoundaries[0] !== 0) {
    sceneBoundaries.unshift(0);
  }

  const mergedBoundaries: number[] = [];
  let lastBoundary = -1;
  for (const boundary of sceneBoundaries) {
    if (lastBoundary === -1 || boundary - lastBoundary >= minSceneFrames) {
      mergedBoundaries.push(boundary);
      lastBoundary = boundary;
    }
  }

  const scenes: Scene[] = [];

  for (let i = 0; i < mergedBoundaries.length; i++) {
    const start = mergedBoundaries[i];
    const end = i < mergedBoundaries.length - 1
      ? mergedBoundaries[i + 1] - 1
      : frames.length - 1;

    if (end - start + 1 < minSceneFrames && scenes.length > 0) {
      const lastScene = scenes[scenes.length - 1];
      lastScene.endFrameIndex = end;
      const sims = similarities.slice(lastScene.startFrameIndex, end + 1);
      lastScene.averageSimilarity = sims.reduce((s, sim) => s + sim.similarity, 0) / sims.length;
    } else {
      const sims = similarities.slice(start, end + 1);
      const avgSim = sims.reduce((s, sim) => s + sim.similarity, 0) / sims.length;
      const midFrame = frames[Math.floor((start + end) / 2)];
      scenes.push({
        id: generateId(),
        startFrameIndex: start,
        endFrameIndex: end,
        averageSimilarity: avgSim,
        dominantColor: midFrame ? rgbToHex(getDominantColor(midFrame.imageData)) : '#888888',
        label: `场景 ${scenes.length + 1}`,
      });
    }
  }

  if (onProgress) {
    onProgress(100);
  }

  return { similarities, scenes };
}

export function getFramesInScene(frames: Frame[], scene: Scene): Frame[] {
  return frames.slice(scene.startFrameIndex, scene.endFrameIndex + 1);
}

export function findSceneAtFrame(scenes: Scene[], frameIndex: number): Scene | null {
  for (const scene of scenes) {
    if (frameIndex >= scene.startFrameIndex && frameIndex <= scene.endFrameIndex) {
      return scene;
    }
  }
  return null;
}
