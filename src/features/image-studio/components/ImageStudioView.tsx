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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">Image Studio</h1>
          <p className="text-sm text-muted mt-1">
            Resize, crop, convert, and compress images with 100% in-browser processing.
          </p>
        </div>
        {sourceMeta && (
          <button
            onClick={handleReset}
            className="px-3 py-1.5 text-xs font-semibold text-ink hover:text-accent bg-bg border border-line w-fit"
          >
            Reset / Change File
          </button>
        )}
      </div>

      {!sourceMeta && (
        <ImageDropzone onImageLoaded={handleImageLoaded} isProcessing={processingState.status === 'processing'} />
      )}

      {sourceMeta && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5 bg-bg p-6 border border-line">
            <div className="flex items-center justify-between p-3 bg-surface text-xs">
              <span className="font-semibold text-ink truncate">{sourceMeta.name}</span>
              <span className="font-mono tabular-nums text-muted flex-shrink-0 ml-2">
                {sourceMeta.width}×{sourceMeta.height} • {formatBytes(sourceMeta.sizeBytes)}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-ink">Resize Dimensions</span>
                <button
                  type="button"
                  onClick={() => setResize((p) => ({ ...p, maintainAspectRatio: !p.maintainAspectRatio }))}
                  className={`text-xs font-semibold px-2.5 py-1 border ${
                    resize.maintainAspectRatio
                      ? 'bg-surface text-accent border-accent'
                      : 'bg-bg text-muted border-line'
                  }`}
                  title={resize.maintainAspectRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                >
                  {resize.maintainAspectRatio ? 'Locked Ratio' : 'Free Ratio'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-muted font-medium mb-1 block">Width (px)</span>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={resize.width || ''}
                    onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-line font-mono tabular-nums text-sm focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-muted font-medium mb-1 block">Height (px)</span>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={resize.height || ''}
                    onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-line font-mono tabular-nums text-sm focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-muted mr-1">Scale:</span>
                {[0.25, 0.5, 0.75, 1.0, 1.5, 2.0].map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => applyScalePreset(factor)}
                    className="px-2 py-1 text-xs font-mono font-medium bg-surface hover:text-accent text-ink"
                  >
                    {factor * 100}%
                  </button>
                ))}
              </div>
            </div>

            <hr className="border-line" />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="enable-crop" className="text-sm font-bold text-ink">
                  Crop Area
                </label>
                <input
                  id="enable-crop"
                  type="checkbox"
                  checked={crop.enabled}
                  onChange={(e) => setCrop((p) => ({ ...p, enabled: e.target.checked }))}
                  className="w-4 h-4 accent-accent cursor-pointer"
                />
              </div>

              {crop.enabled && (
                <div className="p-3 bg-surface grid grid-cols-2 gap-2 text-xs">
                  {([
                    ['X Offset', 'x', 0],
                    ['Y Offset', 'y', 0],
                    ['Crop Width', 'width', 1],
                    ['Crop Height', 'height', 1],
                  ] as const).map(([label, key, minVal]) => (
                    <label key={key} className="block">
                      <span className="text-muted block mb-1">{label}</span>
                      <input
                        type="number"
                        min={minVal}
                        value={crop[key]}
                        onChange={(e) =>
                          setCrop((p) => ({ ...p, [key]: parseInt(e.target.value) || minVal }))
                        }
                        className="w-full px-2 py-1.5 border border-line bg-bg font-mono tabular-nums text-sm"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>

            <hr className="border-line" />

            <div className="space-y-4">
              <span className="text-sm font-bold text-ink block">Format &amp; Compression</span>
              <label className="block">
                <span className="text-xs text-muted font-medium mb-1 block">Output Format</span>
                <select
                  value={compression.format}
                  onChange={(e) =>
                    setCompression((p) => ({ ...p, format: e.target.value as SupportedOutputFormat }))
                  }
                  className="w-full px-3 py-2 border border-line text-sm bg-bg font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                >
                  <option value="image/jpeg">JPEG (.jpg) — Best for photos &amp; small size</option>
                  <option value="image/webp">WebP (.webp) — Modern, superior compression</option>
                  <option value="image/png">PNG (.png) — Lossless, transparency support</option>
                </select>
              </label>

              {compression.format !== 'image/png' && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted">Quality:</span>
                    <span className="font-mono tabular-nums text-accent font-bold">{Math.round(compression.quality * 100)}%</span>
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
                    className="w-full accent-accent cursor-pointer"
                  />
                </div>
              )}

              <div className="p-3 bg-surface space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">Target Max File Size (Optional)</span>
                  {compression.targetSizeKb && (
                    <button
                      type="button"
                      onClick={() => setCompression((p) => ({ ...p, targetSizeKb: null }))}
                      className="text-[11px] text-accent hover:underline font-medium"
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
                    className="w-full px-3 py-1.5 border border-line font-mono tabular-nums text-sm bg-bg focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                  <span className="text-xs font-mono font-semibold text-muted">KB</span>
                </div>
                {compression.targetSizeKb && (
                  <label className="flex items-start gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={compression.allowDimensionReductionForTarget}
                      onChange={(e) =>
                        setCompression((p) => ({ ...p, allowDimensionReductionForTarget: e.target.checked }))
                      }
                      className="w-3.5 h-3.5 mt-0.5 accent-accent"
                    />
                    <span className="text-[11px] text-muted leading-tight">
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
              className="w-full py-3 px-4 bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-bold text-sm transition-colors"
            >
              {processingState.status === 'processing'
                ? 'Processing in Browser...'
                : 'Apply & Generate Preview'}
            </button>

            {processingState.progressMessage && (
              <p className="text-xs text-center text-muted">{processingState.progressMessage}</p>
            )}
            {processingState.error && (
              <div className="p-3 bg-surface border border-accent text-xs text-accent font-medium">
                {processingState.error}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-bg p-6 border border-line space-y-5">
            <h2 className="text-lg font-bold text-ink">
              {result ? 'Result & Comparison' : 'Original Preview'}
            </h2>

            <div className="bg-surface overflow-hidden flex items-center justify-center min-h-[300px] max-h-[460px]">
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
                  <div className="p-3 bg-surface">
                    <span className="text-muted block">Original Size</span>
                    <span className="font-mono tabular-nums text-sm font-bold text-ink">{formatBytes(sourceMeta.sizeBytes)}</span>
                    <span className="font-mono tabular-nums text-[11px] text-muted block">{sourceMeta.width}×{sourceMeta.height} px</span>
                  </div>
                  <div className="p-3 bg-surface border-l-2 border-accent">
                    <span className="text-accent block">Transformed Size</span>
                    <span className="font-mono tabular-nums text-sm font-bold text-accent">{formatBytes(result.sizeBytes)}</span>
                    <span className="font-mono tabular-nums text-[11px] text-muted block">{result.width}×{result.height} px</span>
                  </div>
                  <div className="p-3 bg-surface col-span-2 sm:col-span-1">
                    <span className="text-muted block">Size Difference</span>
                    {(() => {
                      const c = calculatePercentageChange(sourceMeta.sizeBytes, result.sizeBytes);
                      return (
                        <span className="font-mono tabular-nums text-sm font-bold text-ink">
                          {c.isReduction ? `-${c.percentage}%` : `+${c.percentage}%`}
                        </span>
                      );
                    })()}
                    <span className="font-mono tabular-nums text-[11px] text-muted block">in {result.processingTimeMs} ms</span>
                  </div>
                </div>

                {result.targetSizeAchieved !== undefined && (
                  <div className="p-3 border-l-2 border-accent bg-surface text-xs text-ink space-y-0.5">
                    <span className="font-bold text-accent">
                      {result.targetSizeAchieved ? 'Target Size Met' : 'Target Size Note'}
                    </span>
                    {result.targetSizeExplanation && <p className="text-muted">{result.targetSizeExplanation}</p>}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full py-3.5 px-6 bg-accent hover:bg-accent-hover text-white font-bold text-sm transition-colors"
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
