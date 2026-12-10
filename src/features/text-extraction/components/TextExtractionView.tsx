'use client';

import React, { useState } from 'react';
import { TextExtractionResult } from '../types';
import { extractTextFromPDF } from '../lib/text-extractor';
import { FileDropzone } from '@/components/FileDropzone';

export const TextExtractionView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TextExtractionResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [activePage, setActivePage] = useState<number>(1);

  const handleFilesSelected = async (files: File[]) => {
    const selectedFile = files[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setError(null);
    setResult(null);
    setIsProcessing(true);
    setProgress(null);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const res = await extractTextFromPDF(buffer, selectedFile.name, (current, total) => {
        setProgress({ current, total });
      });
      setResult(res);
      setActivePage(1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to extract text from PDF document.');
    } finally {
      setIsProcessing(false);
      setProgress(null);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  const handleCopyAll = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.rawFullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!result || !file) return;
    const baseName = file.name.replace(/\.[^/.]+$/, '');
    const blob = new Blob([result.rawFullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}-extracted-fileflix.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            Text Extraction Studio
          </h1>
          <p className="text-sm text-muted mt-1">
            Extract text from digital PDFs page-by-page with 100% in-browser processing.
          </p>
        </div>
        {file && (
          <button
            onClick={handleReset}
            className="px-3 py-1.5 text-xs font-semibold text-ink hover:text-accent bg-bg border border-line w-fit"
          >
            Reset Document
          </button>
        )}
      </div>

      {!file && (
        <FileDropzone
          accept="application/pdf"
          isProcessing={isProcessing}
          title="Select a PDF to extract text"
          subtitle="Processes locally in your browser memory"
          badgeText="Text and files are never transmitted across the network"
          ariaLabel="Upload PDF for text extraction"
          onFilesSelected={handleFilesSelected}
        />
      )}

      {isProcessing && (
        <div className="p-8 text-center bg-bg border border-line space-y-2 max-w-xl mx-auto">
          <h3 className="text-base font-bold text-ink">Extracting text in your browser...</h3>
          {progress && (
            <p className="text-xs font-mono tabular-nums text-muted font-medium">
              Reading Page {progress.current} of {progress.total}
            </p>
          )}
        </div>
      )}

      {error && (
        <div className="p-4 bg-surface border border-accent text-sm text-accent max-w-2xl mx-auto">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ['Total Pages', result.summary.totalPages],
              ['Text Pages', result.summary.textPagesCount],
              ['Total Words', result.summary.totalWords],
              ['Processing Time', `${result.processingTimeMs} ms`],
            ].map(([label, val]) => (
              <div key={String(label)} className="bg-surface p-4">
                <span className="text-xs text-muted font-medium block">{label}</span>
                <span className="text-xl font-mono tabular-nums font-bold text-ink">{val}</span>
              </div>
            ))}
          </div>

          {result.summary.requiresOCR && (
            <div className="p-4 bg-surface border-l-2 border-accent text-xs text-ink space-y-1">
              <span className="font-bold text-accent">Scanned / Image-Based Pages Detected</span>
              <p className="text-muted">{result.summary.explanation}</p>
              <p className="text-[11px] text-muted">
                Digital text extraction reads embedded fonts. Scanned photos require OCR image recognition, which is not enabled.
              </p>
            </div>
          )}

          <div className="bg-bg border border-line overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface">
              <span className="font-bold text-ink text-sm truncate">{result.filename}</span>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="px-3 py-1.5 text-xs font-semibold bg-bg border border-line text-ink hover:border-accent"
                >
                  {copied ? 'Copied Full Text' : 'Copy All Text'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="px-3 py-1.5 text-xs font-semibold bg-accent text-white hover:bg-accent-hover"
                >
                  Download .TXT
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1 px-4 py-2 border-b border-line overflow-x-auto bg-bg text-xs">
              <span className="text-muted font-medium mr-2">Page:</span>
              {result.pages.map((p) => (
                <button
                  key={p.pageNumber}
                  onClick={() => setActivePage(p.pageNumber)}
                  className={`px-3 py-1 font-mono font-bold transition-colors ${
                    activePage === p.pageNumber
                      ? 'bg-accent text-white'
                      : 'text-ink hover:bg-surface hover:text-accent'
                  }`}
                >
                  {p.pageNumber}
                  {p.isImageOnlyOrEmpty && <span className="ml-1 text-[10px]">*</span>}
                </button>
              ))}
            </div>

            <div className="p-6">
              {(() => {
                const page = result.pages.find((p) => p.pageNumber === activePage);
                if (!page) return null;

                if (page.isImageOnlyOrEmpty) {
                  return (
                    <div className="p-8 text-center space-y-2 bg-surface border border-dashed border-line">
                      <p className="text-sm font-semibold text-ink">
                        No extractable text on Page {page.pageNumber}
                      </p>
                      <p className="text-xs text-muted max-w-md mx-auto">
                        This page contains fewer than 15 characters of embedded text and is likely a scanned image or blank page.
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted border-b border-line pb-2">
                      <span>Page {page.pageNumber} Content</span>
                      <span className="font-mono tabular-nums">
                        {page.wordCount} words • {page.characterCount} characters
                      </span>
                    </div>
                    <pre className="p-4 bg-surface text-ink font-mono text-xs sm:text-sm whitespace-pre-wrap leading-relaxed overflow-x-auto border border-line">
                      {page.text}
                    </pre>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
