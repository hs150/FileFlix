'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { PDFItem, PDFPageInfo, PDFProcessingResult, PDFStudioMode } from '../types';
import { loadPDFInfo, mergePDFs, transformPDFPages, PDFProcessingError } from '../lib/pdf-processor';
import { formatBytes } from '../../image-studio/lib/image-math';
import { PDFThumbnailService } from '../lib/pdf-thumbnail-queue';
import { PDFPageThumbnail } from './PDFPageThumbnail';
import { FileDropzone } from '@/components/FileDropzone';

export const PDFStudioView: React.FC = () => {
  const [mode, setMode] = useState<PDFStudioMode>('merge');
  const [mergeItems, setMergeItems] = useState<PDFItem[]>([]);
  const [organizeItem, setOrganizeItem] = useState<PDFItem | null>(null);
  const [pages, setPages] = useState<PDFPageInfo[]>([]);
  const [thumbnailService, setThumbnailService] = useState<PDFThumbnailService | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PDFProcessingResult | null>(null);

  const cleanupResultUrl = useCallback(() => {
    if (result?.url) URL.revokeObjectURL(result.url);
  }, [result]);

  useEffect(() => {
    return () => {
      cleanupResultUrl();
      if (thumbnailService) thumbnailService.destroy();
    };
  }, [cleanupResultUrl, thumbnailService]);

  const handleReset = () => {
    cleanupResultUrl();
    if (thumbnailService) {
      thumbnailService.destroy();
      setThumbnailService(null);
    }
    setMergeItems([]);
    setOrganizeItem(null);
    setPages([]);
    setResult(null);
    setError(null);
  };

  const switchMode = (newMode: PDFStudioMode) => {
    if (newMode !== mode) {
      handleReset();
      setMode(newMode);
    }
  };

  const parsePDFFiles = async (files: File[]): Promise<PDFItem[]> => {
    setError(null);
    const loaded: PDFItem[] = [];
    const errors: string[] = [];
    for (const file of files) {
      try {
        const buffer = await file.arrayBuffer();
        loaded.push(await loadPDFInfo(buffer, file));
      } catch (err: unknown) {
        if (err instanceof PDFProcessingError || err instanceof Error) {
          errors.push(`${file.name}: ${err.message}`);
        } else {
          errors.push(`${file.name}: Failed to read file.`);
        }
      }
    }
    if (errors.length > 0) setError(errors.join(' | '));
    return loaded;
  };

  const handleMergeFiles = async (files: File[]) => {
    const items = await parsePDFFiles(files);
    if (items.length > 0) {
      setMergeItems((prev) => [...prev, ...items]);
      setResult(null);
    }
  };

  const handleOrganizeFiles = async (files: File[]) => {
    const items = await parsePDFFiles(files.slice(0, 1));
    if (items.length > 0) {
      const item = items[0];
      if (thumbnailService) thumbnailService.destroy();
      setThumbnailService(new PDFThumbnailService(item.buffer.slice(0), item.id));
      setOrganizeItem(item);
      setPages([...item.pages]);
      setResult(null);
    }
  };

  const moveMergeItem = (index: number, direction: 'up' | 'down') => {
    setMergeItems((prev) => {
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleExecuteMerge = async () => {
    if (mergeItems.length < 2) {
      setError('Please add at least 2 PDF files to merge.');
      return;
    }
    try {
      setIsProcessing(true);
      setError(null);
      cleanupResultUrl();
      setResult(await mergePDFs(mergeItems.map((i) => ({ buffer: i.buffer, name: i.name })), 'merged-document-fileflix.pdf'));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF files.');
    } finally {
      setIsProcessing(false);
    }
  };

  const rotatePage = (index: number, delta: 90 | -90) => {
    setPages((prev) =>
      prev.map((p, i) => (i === index ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p))
    );
  };

  const rotateAllPages = (delta: 90 | -90) => {
    setPages((prev) => prev.map((p) => ({ ...p, rotation: (p.rotation + delta + 360) % 360 })));
  };

  const togglePageSelection = (index: number) => {
    setPages((prev) => prev.map((p, i) => (i === index ? { ...p, selected: !p.selected } : p)));
  };

  const movePage = (index: number, direction: 'left' | 'right') => {
    setPages((prev) => {
      const target = direction === 'left' ? index - 1 : index + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleExecuteOrganize = async () => {
    if (!organizeItem) return;
    try {
      setIsProcessing(true);
      setError(null);
      cleanupResultUrl();
      const baseName = organizeItem.name.replace(/\.[^/.]+$/, '');
      setResult(await transformPDFPages(organizeItem.buffer, pages, `${baseName}-organized-fileflix.pdf`));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to transform PDF pages.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-red-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">PDF Studio</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Merge, split, extract, rotate, and organize PDF documents locally.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            Zero Server Uploads
          </span>
          {(mergeItems.length > 0 || organizeItem) && (
            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-700 hover:text-red-600 bg-white border border-neutral-300"
            >
              Reset Files
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center p-1 bg-neutral-100 border border-neutral-200 rounded-xl w-fit">
        {([
          ['merge', 'Merge PDF Files'],
          ['organize', 'Organize, Rotate & Split'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => switchMode(key)}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
              mode === key ? 'bg-red-600 text-white' : 'text-neutral-700 hover:text-red-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {mode === 'merge' && (
        <div className="space-y-6">
          {mergeItems.length === 0 ? (
            <FileDropzone
              accept="application/pdf"
              multiple
              isProcessing={isProcessing}
              title="Drop PDF files here to merge, or click to browse"
              subtitle="Processes locally in your browser with zero server uploads"
              ariaLabel="Upload PDF files"
              onFilesSelected={handleMergeFiles}
            />
          ) : (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-neutral-900">
                      Files to Merge ({mergeItems.length})
                    </h2>
                    <span className="text-xs text-neutral-500">Use arrows to change sequence</span>
                  </div>
                  <label className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 cursor-pointer">
                    + Add More PDFs
                    <input
                      type="file"
                      accept="application/pdf"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) void handleMergeFiles(Array.from(e.target.files));
                      }}
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  {mergeItems.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 text-sm"
                    >
                      <div className="flex items-center gap-3 truncate">
                        <span className="w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>
                        <div className="truncate">
                          <p className="font-semibold text-neutral-900 truncate">{item.name}</p>
                          <p className="text-xs text-neutral-500">
                            {item.pageCount} pages • {formatBytes(item.sizeBytes)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveMergeItem(idx, 'up')}
                          className="px-2 py-1 rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:border-red-600 disabled:opacity-30"
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === mergeItems.length - 1}
                          onClick={() => moveMergeItem(idx, 'down')}
                          className="px-2 py-1 rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:border-red-600 disabled:opacity-30"
                          title="Move down"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => setMergeItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="px-2 py-1 rounded border border-red-200 bg-red-50 text-xs font-bold text-red-700 hover:bg-red-100 ml-1"
                          title="Remove file"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={isProcessing || mergeItems.length < 2}
                  onClick={handleExecuteMerge}
                  className="w-full py-3.5 px-4 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-xl font-bold text-sm transition-colors"
                >
                  {isProcessing
                    ? 'Merging and Validating in Browser...'
                    : `Merge ${mergeItems.length} PDFs (${mergeItems.reduce((acc, it) => acc + it.pageCount, 0)} Total Pages)`}
                </button>
              </div>

              {result && (
                <div className="bg-white p-6 rounded-xl border border-red-200 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-neutral-900">PDF Merge Successful &amp; Verified</h3>
                    <p className="text-xs text-neutral-600">
                      Output verified with {result.pageCount} pages • {formatBytes(result.sizeBytes)} • processed in {result.processingTimeMs} ms
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="flex-1 py-3 px-6 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm"
                    >
                      Download Merged PDF
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="py-3 px-4 border border-neutral-300 hover:border-red-600 text-neutral-800 rounded-xl font-medium text-sm"
                    >
                      Start New Operation
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'organize' && (
        <div className="space-y-6">
          {!organizeItem ? (
            <FileDropzone
              accept="application/pdf"
              isProcessing={isProcessing}
              title="Drop your PDF here to organize, rotate or split"
              subtitle="Processes locally in your browser with zero server uploads"
              ariaLabel="Upload PDF file"
              onFilesSelected={handleOrganizeFiles}
            />
          ) : (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-xl border border-neutral-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-3">
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-bold text-neutral-900 text-sm truncate">{organizeItem.name}</span>
                    <span className="text-xs text-neutral-500 flex-shrink-0">
                      ({pages.length} Pages • {formatBytes(organizeItem.sizeBytes)})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => rotateAllPages(90)}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                    >
                      Rotate All (+90°)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPages((p) => p.map((item) => ({ ...item, selected: true })))}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-neutral-300 hover:border-red-600 text-neutral-800"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setPages((p) => p.map((item) => ({ ...item, selected: false })))}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-neutral-300 hover:border-red-600 text-neutral-800"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 pt-2">
                  {pages.map((page, index) => (
                    <div
                      key={`page-${page.originalIndex}-${index}`}
                      className={`flex flex-col items-center p-3 rounded-xl border transition-colors ${
                        page.selected
                          ? 'border-red-600 bg-red-50/30'
                          : 'border-neutral-200 bg-neutral-50 opacity-60'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between mb-2">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-neutral-900 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={page.selected}
                            onChange={() => togglePageSelection(index)}
                            className="w-3.5 h-3.5 accent-red-600 cursor-pointer"
                          />
                          <span>Page {page.originalIndex + 1}</span>
                        </label>
                        <span className="text-[10px] font-bold text-neutral-600 bg-neutral-200/70 px-1.5 py-0.5 rounded">
                          #{index + 1}
                        </span>
                      </div>

                      <div className="relative w-full flex items-center justify-center p-2 bg-white border border-neutral-200 rounded-lg overflow-hidden my-1 min-h-[155px]">
                        <div style={{ transform: `rotate(${page.rotation}deg)` }} className="transition-transform duration-150">
                          <PDFPageThumbnail
                            thumbnailService={thumbnailService}
                            pageNumber={page.originalIndex + 1}
                            pageWidth={page.width}
                            pageHeight={page.height}
                            rotation={page.rotation}
                          />
                        </div>
                      </div>

                      <div className="w-full flex items-center justify-between pt-2 border-t border-neutral-200 mt-1 text-[10px]">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => rotatePage(index, -90)}
                            className="px-1.5 py-0.5 rounded border border-neutral-300 bg-white hover:border-red-600 text-neutral-700 font-semibold"
                            title="Rotate Left 90°"
                          >
                            -90°
                          </button>
                          <button
                            type="button"
                            onClick={() => rotatePage(index, 90)}
                            className="px-1.5 py-0.5 rounded border border-neutral-300 bg-white hover:border-red-600 text-neutral-700 font-semibold"
                            title="Rotate Right 90°"
                          >
                            +90°
                          </button>
                        </div>
                        <span className="font-semibold text-neutral-600">{page.rotation}°</span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => movePage(index, 'left')}
                            className="px-1 py-0.5 rounded hover:bg-neutral-200 text-neutral-700 disabled:opacity-30 font-bold"
                            title="Move earlier"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            disabled={index === pages.length - 1}
                            onClick={() => movePage(index, 'right')}
                            className="px-1 py-0.5 rounded hover:bg-neutral-200 text-neutral-700 disabled:opacity-30 font-bold"
                            title="Move later"
                          >
                            →
                          </button>
                          <button
                            type="button"
                            onClick={() => setPages((prev) => prev.filter((_, i) => i !== index))}
                            className="px-1 py-0.5 rounded hover:bg-red-100 text-red-600 font-bold"
                            title="Remove Page"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-neutral-200">
                  <button
                    type="button"
                    disabled={isProcessing || selectedCount === 0}
                    onClick={handleExecuteOrganize}
                    className="w-full py-3.5 px-4 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white rounded-xl font-bold text-sm transition-colors"
                  >
                    {isProcessing
                      ? 'Processing & Validating in Browser...'
                      : `Export ${selectedCount} of ${pages.length} Pages`}
                  </button>
                </div>
              </div>

              {result && (
                <div className="bg-white p-6 rounded-xl border border-red-200 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-neutral-900">Exported PDF Generated &amp; Verified</h3>
                    <p className="text-xs text-neutral-600">
                      Output contains {result.pageCount} pages • {formatBytes(result.sizeBytes)} • processed in {result.processingTimeMs} ms
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="flex-1 py-3 px-6 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm"
                    >
                      Download Organized PDF
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="py-3 px-4 border border-neutral-300 hover:border-red-600 text-neutral-800 rounded-xl font-medium text-sm"
                    >
                      Process Another Document
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
