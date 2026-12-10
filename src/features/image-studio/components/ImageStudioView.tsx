'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ImageMetadata,
  ResizeSettings,
  CropSettings,
  CompressionSettings,
  ProcessingResult,
  ProcessingState,
  SupportedOutputFormat,
} from '../types';
import { ImageDropzone } from '@/components/FileDropzone';
import { processImageLocally } from '../lib/image-processor';
import {
  formatBytes,
  calculatePercentageChange,
  calculateHeightFromWidth,
  calculateWidthFromHeight,
} from '../lib/image-math';

export const ImageStudioView: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceMeta, setSourceMeta] = useState<ImageMetadata | null>(null);
  const [resize, setResize] = useState<ResizeSettings>({
    enabled: true,
    width: 0,
    height: 0,
    maintainAspectRatio: true,
  });
  const [crop, setCrop] = useState<CropSettings>({
    enabled: false,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const [compression, setCompression] = useState<CompressionSettings>({
    format: 'image/jpeg',
    quality: 0.85,
    targetSizeKb: null,
    allowDimensionReductionForTarget: false,
  });
  const [processingState, setProcessingState] = useState<ProcessingState>({
    status: 'idle',
    progressMessage: '',
    error: null,
  });
  const [result, setResult] = useState<ProcessingResult | null>(null);

  const cleanupResources = useCallback(() => {
    if (sourceMeta?.objectUrl) URL.revokeObjectURL(sourceMeta.objectUrl);
    if (result?.url) URL.revokeObjectURL(result.url);
  }, [sourceMeta, result]);

  useEffect(() => () => cleanupResources(), [cleanupResources]);

  const handleImageLoaded = (meta: ImageMetadata, file: File) => {
    cleanupResources();
    setSourceFile(file);
    setSourceMeta(meta);
    setResult(null);
    setProcessingState({ status: 'idle', progressMessage: '', error: null });
    setResize({ enabled: true, width: meta.width, height: meta.height, maintainAspectRatio: true });
    setCrop({ enabled: false, x: 0, y: 0, width: meta.width, height: meta.height });

    const defaultFormat: SupportedOutputFormat =
      meta.format === 'image/png' ? 'image/png' : meta.format === 'image/webp' ? 'image/webp' : 'image/jpeg';
    setCompression({ format: defaultFormat, quality: 0.85, targetSizeKb: null, allowDimensionReductionForTarget: false });
  };

  const handleReset = () => {
    cleanupResources();
    setSourceFile(null);
    setSourceMeta(null);
    setResult(null);
    setProcessingState({ status: 'idle', progressMessage: '', error: null });
  };

  const activeRatio = () =>
    sourceMeta ? (crop.enabled && crop.height > 0 ? crop.width / crop.height : sourceMeta.aspectRatio) : 1;

  const handleWidthChange = (w: number) =>
    setResize((prev) =>
      prev.maintainAspectRatio && sourceMeta
        ? { ...prev, width: w, height: calculateHeightFromWidth(w, activeRatio()) }
        : { ...prev, width: w }
    );

  const handleHeightChange = (h: number) =>
    setResize((prev) =>
      prev.maintainAspectRatio && sourceMeta
        ? { ...prev, height: h, width: calculateWidthFromHeight(h, activeRatio()) }
        : { ...prev, height: h }
    );

  const applyScalePreset = (factor: number) => {
    if (!sourceMeta) return;
    const baseW = crop.enabled ? crop.width : sourceMeta.width;
    const baseH = crop.enabled ? crop.height : sourceMeta.height;
    setResize((prev) => ({ ...prev, width: Math.round(baseW * factor), height: Math.round(baseH * factor) }));
  };

  const handleProcess = async () => {
    if (!sourceFile || !sourceMeta) return;
    try {
      setProcessingState({ status: 'processing', progressMessage: 'Starting local browser processing...', error: null });
      if (result?.url) URL.revokeObjectURL(result.url);

      const res = await processImageLocally({
        sourceBlob: sourceFile,
        resize,
        crop,
        compression,
        onProgress: (msg) => setProcessingState((prev) => ({ ...prev, progressMessage: msg })),
      });
      setResult(res);
      setProcessingState({ status: 'success', progressMessage: 'Processing completed successfully.', error: null });
    } catch (err: unknown) {
      setProcessingState({
        status: 'error',
        progressMessage: '',
        error: err instanceof Error ? err.message : 'Unknown image processing error.',
      });
    }
  };

  const handleDownload = () => {
    if (!result || !sourceMeta) return;
    const ext = result.format === 'image/jpeg' ? 'jpg' : result.format === 'image/png' ? 'png' : 'webp';
    const baseName = sourceMeta.name.replace(/\.[^/.]+$/, '');
    const a = document.createElement('a');
    a.href = result.url;
    a.download = `${baseName}-fileflix.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-red-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">Image Studio</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Resize, crop, convert, and compress images with 100% in-browser processing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            Zero Server Uploads
          </span>
          {sourceMeta && (
            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-700 hover:text-red-600 bg-white border border-neutral-300"
            >
              Reset / Change File
            </button>
          )}
        </div>
      </div>

      {!sourceMeta && (
        <ImageDropzone onImageLoaded={handleImageLoaded} isProcessing={processingState.status === 'processing'} />
      )}

      {sourceMeta && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5 bg-white p-6 rounded-xl border border-neutral-200">
            <div className="flex items-center justify-between p-3 rounded-lg bg-red-50/50 border border-red-200 text-xs">
              <span className="font-semibold text-neutral-900 truncate">{sourceMeta.name}</span>
              <span className="text-neutral-600 flex-shrink-0 ml-2">
                {sourceMeta.width}×{sourceMeta.height} • {formatBytes(sourceMeta.sizeBytes)}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-900">Resize Dimensions</span>
                <button
                  type="button"
                  onClick={() => setResize((p) => ({ ...p, maintainAspectRatio: !p.maintainAspectRatio }))}
                  className={`text-xs font-semibold px-2.5 py-1 rounded border ${
                    resize.maintainAspectRatio
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-white text-neutral-600 border-neutral-300'
                  }`}
                  title={resize.maintainAspectRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                >
                  {resize.maintainAspectRatio ? 'Locked Ratio' : 'Free Ratio'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-neutral-600 font-medium mb-1 block">Width (px)</span>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={resize.width || ''}
                    onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-neutral-600 font-medium mb-1 block">Height (px)</span>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={resize.height || ''}
                    onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-neutral-500 mr-1">Scale:</span>
                {[0.25, 0.5, 0.75, 1.0, 1.5, 2.0].map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => applyScalePreset(factor)}
                    className="px-2 py-1 text-xs font-medium bg-neutral-100 hover:bg-red-50 hover:text-red-700 text-neutral-800 rounded"
                  >
                    {factor * 100}%
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-neutral-200" />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="enable-crop" className="text-sm font-bold text-neutral-900">
                  Crop Area
                </label>
                <input
                  id="enable-crop"
                  type="checkbox"
                  checked={crop.enabled}
                  onChange={(e) => setCrop((p) => ({ ...p, enabled: e.target.checked }))}
                  className="w-4 h-4 accent-red-600 cursor-pointer"
                />
              </div>

              {crop.enabled && (
                <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 grid grid-cols-2 gap-2 text-xs">
                  {([
                    ['X Offset', 'x', 0],
                    ['Y Offset', 'y', 0],
                    ['Crop Width', 'width', 1],
                    ['Crop Height', 'height', 1],
                  ] as const).map(([label, key, minVal]) => (
                    <label key={key} className="block">
                      <span className="text-neutral-600 block mb-1">{label}</span>
                      <input
                        type="number"
                        min={minVal}
                        value={crop[key]}
                        onChange={(e) =>
                          setCrop((p) => ({ ...p, [key]: parseInt(e.target.value) || minVal }))
                        }
                        className="w-full px-2 py-1.5 border border-neutral-300 rounded bg-white text-sm"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>

            <hr className="border-neutral-200" />

            <div className="space-y-4">
              <span className="text-sm font-bold text-neutral-900 block">Format &amp; Compression</span>
              <label className="block">
                <span className="text-xs text-neutral-600 font-medium mb-1 block">Output Format</span>
                <select
                  value={compression.format}
                  onChange={(e) =>
                    setCompression((p) => ({ ...p, format: e.target.value as SupportedOutputFormat }))
                  }
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
                >
                  <option value="image/jpeg">JPEG (.jpg) — Best for photos &amp; small size</option>
                  <option value="image/webp">WebP (.webp) — Modern, superior compression</option>
                  <option value="image/png">PNG (.png) — Lossless, transparency support</option>
                </select>
              </label>

              {compression.format !== 'image/png' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-neutral-600">Quality:</span>
                    <span className="text-red-600 font-bold">{Math.round(compression.quality * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={compression.quality}
                    onChange={(e) =>
                      setCompression((p) => ({
                        ...p,
                        quality: parseFloat(e.target.value),
                        targetSizeKb: null,
                      }))
                    }
                    className="w-full accent-red-600 cursor-pointer"
                  />
                </div>
              )}

              <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-700">Target Max File Size (Optional)</span>
                  {compression.targetSizeKb && (
                    <button
                      type="button"
                      onClick={() => setCompression((p) => ({ ...p, targetSizeKb: null }))}
                      className="text-[11px] text-red-600 hover:underline font-medium"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="5"
                    max="50000"
                    placeholder="e.g. 50"
                    value={compression.targetSizeKb || ''}
                    onChange={(e) =>
                      setCompression((p) => ({ ...p, targetSizeKb: parseInt(e.target.value) || null }))
                    }
                    className="w-full px-3 py-1.5 border border-neutral-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-red-600 focus:outline-none"
                  />
                  <span className="text-xs font-semibold text-neutral-500">KB</span>
                </div>
                {compression.targetSizeKb && (
                  <label className="flex items-start gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={compression.allowDimensionReductionForTarget}
                      onChange={(e) =>
                        setCompression((p) => ({ ...p, allowDimensionReductionForTarget: e.target.checked }))
                      }
                      className="w-3.5 h-3.5 mt-0.5 accent-red-600"
                    />
                    <span className="text-[11px] text-neutral-600 leading-tight">
                      Allow auto-downscaling dimensions if target size cannot be reached by compression alone
                    </span>
                  </label>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={processingState.status === 'processing'}
              onClick={handleProcess}
              className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-xl font-bold text-sm transition-colors"
            >
              {processingState.status === 'processing'
                ? 'Processing in Browser...'
                : 'Apply & Generate Preview'}
            </button>

            {processingState.progressMessage && (
              <p className="text-xs text-center text-neutral-500">{processingState.progressMessage}</p>
            )}
            {processingState.error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {processingState.error}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-neutral-200 space-y-5">
            <h2 className="text-lg font-bold text-neutral-900">
              {result ? 'Result & Comparison' : 'Original Preview'}
            </h2>

            <div className="rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50 flex items-center justify-center min-h-[300px] max-h-[460px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={result ? result.url : sourceMeta.objectUrl}
                alt={result ? 'Processed Preview' : 'Original Image'}
                className="max-h-[460px] w-auto object-contain mx-auto"
              />
            </div>

            {result && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                    <span className="text-neutral-500 block">Original Size</span>
                    <span className="text-sm font-bold text-neutral-900">{formatBytes(sourceMeta.sizeBytes)}</span>
                    <span className="text-[11px] text-neutral-500 block">{sourceMeta.width}×{sourceMeta.height} px</span>
                  </div>
                  <div className="p-3 bg-red-50/60 rounded-lg border border-red-200">
                    <span className="text-red-700 block">Transformed Size</span>
                    <span className="text-sm font-bold text-red-700">{formatBytes(result.sizeBytes)}</span>
                    <span className="text-[11px] text-red-600 block">{result.width}×{result.height} px</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-neutral-200 col-span-2 sm:col-span-1">
                    <span className="text-neutral-500 block">Size Difference</span>
                    {(() => {
                      const c = calculatePercentageChange(sourceMeta.sizeBytes, result.sizeBytes);
                      return (
                        <span className="text-sm font-bold text-neutral-900">
                          {c.isReduction ? `-${c.percentage}%` : `+${c.percentage}%`}
                        </span>
                      );
                    })()}
                    <span className="text-[11px] text-neutral-500 block">in {result.processingTimeMs} ms</span>
                  </div>
                </div>

                {result.targetSizeAchieved !== undefined && (
                  <div className="p-3 rounded-lg border border-red-200 bg-red-50/40 text-xs text-neutral-800 space-y-0.5">
                    <span className="font-bold text-red-700">
                      {result.targetSizeAchieved ? 'Target Size Met' : 'Target Size Note'}
                    </span>
                    {result.targetSizeExplanation && <p className="text-neutral-600">{result.targetSizeExplanation}</p>}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full py-3.5 px-6 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors"
                >
                  Download Processed Image
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
