import {
  CropSettings,
  ResizeSettings,
  CompressionSettings,
  ProcessingResult,
  SupportedOutputFormat,
} from '../types';
import { clampCropBox } from './image-math';

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: SupportedOutputFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error(`Failed to encode image to ${format}`))),
        format,
        quality
      );
    } catch (err) {
      reject(err);
    }
  });
}

export async function loadImageElement(source: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(source);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image data into browser image element.'));
    };
    img.src = url;
  });
}

export interface ProcessImageOptions {
  sourceBlob: Blob;
  resize: ResizeSettings;
  crop: CropSettings;
  compression: CompressionSettings;
  padWhite?: { width: number; height: number };
  onProgress?: (message: string) => void;
  signal?: AbortSignal;
}

// Persistent warm worker pool to eliminate per-call Worker startup overhead
interface WorkerJob {
  resolve: (result: ProcessingResult) => void;
  reject: (err: Error) => void;
  onProgress?: (message: string) => void;
}

let sharedWorker: Worker | null = null;
const activeJobs = new Map<string, WorkerJob>();
let jobSeq = 0;

function resetSharedWorker(reason?: Error) {
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
  if (reason && activeJobs.size > 0) {
    for (const [, job] of activeJobs) job.reject(reason);
    activeJobs.clear();
  }
}

function getSharedWorker(): Worker {
  if (!sharedWorker) {
    sharedWorker = new Worker(new URL('../workers/image.worker.ts', import.meta.url));
    sharedWorker.onmessage = (e: MessageEvent) => {
      const data = e.data;
      const job = activeJobs.get(data.id);
      if (!job) return;

      if (data.type === 'PROGRESS') {
        job.onProgress?.(data.message);
      } else if (data.type === 'SUCCESS') {
        activeJobs.delete(data.id);
        job.resolve({
          blob: data.blob,
          url: URL.createObjectURL(data.blob),
          width: data.width,
          height: data.height,
          sizeBytes: data.sizeBytes,
          format: data.format,
          processingTimeMs: data.processingTimeMs,
          targetSizeAchieved: data.targetSizeAchieved,
          targetSizeExplanation: data.targetSizeExplanation,
        });
      } else if (data.type === 'ERROR') {
        activeJobs.delete(data.id);
        job.reject(new Error(data.error));
      }
    };
    sharedWorker.onerror = (err) => {
      resetSharedWorker(new Error(err.message || 'Worker runtime error.'));
    };
  }
  return sharedWorker;
}

export async function processImageLocally(options: ProcessImageOptions): Promise<ProcessingResult> {
  const supportsWorker =
    typeof window !== 'undefined' &&
    typeof Worker !== 'undefined' &&
    typeof OffscreenCanvas !== 'undefined';

  if (supportsWorker) {
    try {
      return await processInWorker(options);
    } catch (workerErr) {
      if (options.signal?.aborted) throw workerErr;
      console.warn('Web Worker fallback to main thread canvas:', workerErr);
      return processOnMainThread(options);
    }
  }

  return processOnMainThread(options);
}

function processInWorker(options: ProcessImageOptions): Promise<ProcessingResult> {
  return new Promise((resolve, reject) => {
    const { sourceBlob, resize, crop, compression, padWhite, onProgress, signal } = options;
    const worker = getSharedWorker();
    const jobId = `job-${++jobSeq}`;

    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          activeJobs.delete(jobId);
          resetSharedWorker();
          reject(new Error('Image processing aborted by user.'));
        },
        { once: true }
      );
    }

    activeJobs.set(jobId, { resolve, reject, onProgress });
    worker.postMessage({ id: jobId, sourceBlob, resize, crop, compression, padWhite });
  });
}

async function processOnMainThread(options: ProcessImageOptions): Promise<ProcessingResult> {
  const startTime = performance.now();
  const { sourceBlob, resize, crop, compression, padWhite, onProgress } = options;

  onProgress?.('Decoding image in browser memory...');
  const img = await loadImageElement(sourceBlob);
  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;

  if (origWidth === 0 || origHeight === 0) {
    throw new Error('Image has zero dimensions.');
  }

  let cropX = 0;
  let cropY = 0;
  let cropW = origWidth;
  let cropH = origHeight;

  if (crop.enabled) {
    const clamped = clampCropBox(crop, origWidth, origHeight);
    cropX = clamped.x;
    cropY = clamped.y;
    cropW = clamped.width;
    cropH = clamped.height;
  }

  let finalWidth = padWhite ? Math.max(1, Math.round(padWhite.width)) : cropW;
  let finalHeight = padWhite ? Math.max(1, Math.round(padWhite.height)) : cropH;

  if (!padWhite && resize.enabled) {
    if (resize.width > 0 && resize.height > 0) {
      finalWidth = Math.round(resize.width);
      finalHeight = Math.round(resize.height);
    } else if (resize.width > 0) {
      finalWidth = Math.round(resize.width);
      finalHeight = Math.round(finalWidth / (cropW / cropH));
    } else if (resize.height > 0) {
      finalHeight = Math.round(resize.height);
      finalWidth = Math.round(finalHeight * (cropW / cropH));
    }
  }

  finalWidth = Math.max(1, finalWidth);
  finalHeight = Math.max(1, finalHeight);

  onProgress?.('Rendering transformations on canvas...');
  const canvas = document.createElement('canvas');
  canvas.width = finalWidth;
  canvas.height = finalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: false });
  if (!ctx) throw new Error('Failed to acquire 2D rendering context for Canvas.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (compression.format === 'image/jpeg' || padWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, finalWidth, finalHeight);
  } else {
    ctx.clearRect(0, 0, finalWidth, finalHeight);
  }

  if (padWhite) {
    const scale = Math.min(finalWidth / cropW, finalHeight / cropH);
    const drawWidth = Math.max(1, Math.round(cropW * scale));
    const drawHeight = Math.max(1, Math.round(cropH * scale));
    const destX = Math.max(0, Math.round((finalWidth - drawWidth) / 2));
    const destY = Math.max(0, Math.round((finalHeight - drawHeight) / 2));
    ctx.drawImage(img, cropX, cropY, cropW, cropH, destX, destY, drawWidth, drawHeight);
  } else {
    ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, finalWidth, finalHeight);
  }

  let finalBlob: Blob;
  let targetAchieved: boolean | undefined = undefined;
  let explanation: string | undefined = undefined;

  if (compression.targetSizeKb && compression.targetSizeKb > 0) {
    onProgress?.(`Optimizing encoding for target size: ${compression.targetSizeKb} KB...`);
    const targetBytes = compression.targetSizeKb * 1024;

    if (compression.format === 'image/png') {
      finalBlob = await canvasToBlob(canvas, compression.format, 1.0);
      targetAchieved = finalBlob.size <= targetBytes;
      if (!targetAchieved) {
        explanation = `PNG is a lossless format and could not be compressed to ${compression.targetSizeKb} KB without format conversion to WebP/JPEG or dimension downscaling.`;
      }
    } else {
      let low = 0.05;
      let high = 0.98;
      let bestBlob = await canvasToBlob(canvas, compression.format, high);

      if (bestBlob.size <= targetBytes) {
        finalBlob = bestBlob;
        targetAchieved = true;
      } else {
        for (let step = 0; step < 5; step++) {
          const mid = (low + high) / 2;
          const candidateBlob = await canvasToBlob(canvas, compression.format, mid);
          if (candidateBlob.size <= targetBytes) {
            bestBlob = candidateBlob;
            low = mid;
          } else {
            high = mid;
          }
        }

        if (bestBlob.size <= targetBytes) {
          finalBlob = bestBlob;
          targetAchieved = true;
        } else {
          const lowestQualityBlob = await canvasToBlob(canvas, compression.format, low);
          if (lowestQualityBlob.size <= targetBytes) {
            finalBlob = lowestQualityBlob;
            targetAchieved = true;
          } else if (compression.allowDimensionReductionForTarget) {
            onProgress?.('Downscaling dimensions to achieve target size...');
            let scaleCanvas = canvas;
            let currentBlob = lowestQualityBlob;
            let scaleFactor = Math.sqrt(targetBytes / currentBlob.size) * 0.95;

            while (scaleFactor < 0.95 && scaleFactor > 0.1 && currentBlob.size > targetBytes) {
              const scaledW = Math.max(1, Math.round(scaleCanvas.width * scaleFactor));
              const scaledH = Math.max(1, Math.round(scaleCanvas.height * scaleFactor));
              const tempCanvas = document.createElement('canvas');
              tempCanvas.width = scaledW;
              tempCanvas.height = scaledH;
              const tempCtx = tempCanvas.getContext('2d');
              if (!tempCtx) break;

              if (compression.format === 'image/jpeg') {
                tempCtx.fillStyle = '#ffffff';
                tempCtx.fillRect(0, 0, scaledW, scaledH);
              }
              tempCtx.imageSmoothingEnabled = true;
              tempCtx.imageSmoothingQuality = 'high';
              tempCtx.drawImage(scaleCanvas, 0, 0, scaledW, scaledH);

              if (scaleCanvas !== canvas) {
                scaleCanvas.width = 0;
                scaleCanvas.height = 0;
              }
              currentBlob = await canvasToBlob(tempCanvas, compression.format, 0.7);
              finalWidth = scaledW;
              finalHeight = scaledH;
              scaleCanvas = tempCanvas;
              scaleFactor *= 0.9;
            }
            if (scaleCanvas !== canvas) {
              scaleCanvas.width = 0;
              scaleCanvas.height = 0;
            }

            finalBlob = currentBlob;
            targetAchieved = finalBlob.size <= targetBytes;
            explanation = targetAchieved
              ? `Achieved target size with automatic dimension reduction to ${finalWidth}x${finalHeight}px.`
              : `Reduced to ${finalWidth}x${finalHeight}px, resulting in ${(finalBlob.size / 1024).toFixed(1)} KB (target was ${compression.targetSizeKb} KB).`;
          } else {
            finalBlob = lowestQualityBlob;
            targetAchieved = false;
            explanation = `Target size ${compression.targetSizeKb} KB could not be reached at ${finalWidth}x${finalHeight}px without dimension downscaling (smallest achieved: ${(finalBlob.size / 1024).toFixed(1)} KB).`;
          }
        }
      }
    }
  } else {
    onProgress?.(`Encoding to ${compression.format} at ${Math.round(compression.quality * 100)}% quality...`);
    finalBlob = await canvasToBlob(canvas, compression.format, compression.quality);
  }

  canvas.width = 0;
  canvas.height = 0;

  return {
    blob: finalBlob,
    url: URL.createObjectURL(finalBlob),
    width: finalWidth,
    height: finalHeight,
    sizeBytes: finalBlob.size,
    format: compression.format,
    processingTimeMs: Math.round(performance.now() - startTime),
    targetSizeAchieved: targetAchieved,
    targetSizeExplanation: explanation,
  };
}
