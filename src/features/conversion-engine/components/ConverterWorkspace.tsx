'use client';

import React, { useState, useMemo } from 'react';
import {
  FileFormat,
  DetectedFormatInfo,
  ConversionOutput,
  ConversionCategory,
} from '../core/conversion-types';
import {
  UNIVERSAL_CONVERSION_REGISTRY,
  getAvailableOutputsForFormat,
  findConversionDefinition,
} from '../core/conversion-registry';
import { detectFileFormat } from '../core/format-detection';
import { executeConversion } from '../core/conversion-executor';
import { FileDropzone } from '@/components/FileDropzone';

export default function ConverterWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [detectedFormat, setDetectedFormat] = useState<DetectedFormatInfo | null>(null);
  const [availableTargets, setAvailableTargets] = useState<FileFormat[]>([]);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [resultOutput, setResultOutput] = useState<ConversionOutput | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [elapsedTimeMs, setElapsedTimeMs] = useState<number>(0);

  const [explorerCategory, setExplorerCategory] = useState<ConversionCategory | 'all'>('all');
  const [explorerSearch, setExplorerSearch] = useState<string>('');

  const resetResults = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultOutput(null);
    setResultUrl(null);
    setElapsedTimeMs(0);
  };

  const handleFilesSelected = async (files: File[]) => {
    const selectedFile = files[0];
    if (!selectedFile) return;

    setErrorMessage(null);
    resetResults();
    setFile(selectedFile);
    setProcessingStage('Inspecting file headers and syntax...');

    try {
      const buffer = await selectedFile.arrayBuffer();
      const detected = await detectFileFormat(buffer, selectedFile.name);

      if (!detected) {
        setErrorMessage(
          'File format could not be verified. The content does not match any supported binary signature or text syntax.'
        );
        setDetectedFormat(null);
        setAvailableTargets([]);
        setSelectedTargetId('');
        return;
      }

      setDetectedFormat(detected);
      const targets = getAvailableOutputsForFormat(detected.formatId);
      setAvailableTargets(targets);
      setSelectedTargetId(targets.length > 0 ? targets[0].id : '');
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Error reading file.');
    } finally {
      setProcessingStage('');
    }
  };

  const handleFullReset = () => {
    resetResults();
    setFile(null);
    setDetectedFormat(null);
    setAvailableTargets([]);
    setSelectedTargetId('');
    setErrorMessage(null);
  };

  const handleConvert = async () => {
    if (!file || !detectedFormat || !selectedTargetId) return;
    setIsProcessing(true);
    setErrorMessage(null);
    resetResults();

    const t0 = performance.now();
    try {
      setProcessingStage('Executing local conversion in browser memory...');
      const buffer = await file.arrayBuffer();
      const output = await executeConversion(
        { file, name: file.name, sizeBytes: file.size, detectedFormat, buffer },
        selectedTargetId
      );
      setResultOutput(output);
      setResultUrl(URL.createObjectURL(output.blob));
      setElapsedTimeMs(Math.round(performance.now() - t0));
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setIsProcessing(false);
      setProcessingStage('');
    }
  };

  const activeDef =
    detectedFormat && selectedTargetId ? findConversionDefinition(detectedFormat.formatId, selectedTargetId) : undefined;

  const filteredConversions = useMemo(() => {
    const q = explorerSearch.trim().toLowerCase();
    return UNIVERSAL_CONVERSION_REGISTRY.filter((c) => {
      if (explorerCategory !== 'all' && c.category !== explorerCategory) return false;
      if (!q) return true;
      return (
        c.inputExtension.toLowerCase().includes(q) ||
        c.inputFormat.toLowerCase().includes(q) ||
        c.outputExtension.toLowerCase().includes(q) ||
        c.outputFormat.toLowerCase().includes(q) ||
        c.lossinessExplanation.toLowerCase().includes(q)
      );
    });
  }, [explorerCategory, explorerSearch]);

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <div className="text-left space-y-2 border-b border-line pb-5">
        <h1 className="text-3xl font-bold text-ink tracking-tight">Convert Files</h1>
        <p className="text-muted max-w-2xl text-sm">
          Transform archives, spreadsheets, vector art, eBooks, images, and documents directly in browser memory.
        </p>
      </div>

      {!file && (
        <FileDropzone
          accept="*"
          isProcessing={isProcessing}
          title="Drop your file here, or click to browse"
          subtitle="Supports ZIP, TAR, GZ, CSV, TSV, JSON, YAML, XML, XLSX, SVG, EPUB, CBZ, JPEG, PNG, and PDF."
          ariaLabel="Upload file to convert"
          onFilesSelected={handleFilesSelected}
        />
      )}

      {errorMessage && (
        <div className="p-4 bg-surface border border-accent text-accent text-sm">
          <p className="font-bold">Conversion Error</p>
          <p>{errorMessage}</p>
        </div>
      )}

      {file && detectedFormat && (
        <div className="space-y-6">
          <div className="p-5 bg-bg border border-line flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-ink text-base">{file.name}</h3>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-muted mt-1">
                <span>
                  Detected: <strong className="text-ink">{detectedFormat.name}</strong>
                </span>
                <span>•</span>
                <span>{(file.size / 1024).toFixed(1)} KB</span>
                <span>•</span>
                <span className="text-accent font-semibold capitalize">
                  {detectedFormat.confidence.replace('_', ' ')} verified
                </span>
              </div>
            </div>

            <button
              onClick={handleFullReset}
              className="px-3.5 py-1.5 text-xs font-semibold bg-bg border border-line hover:border-accent text-ink"
            >
              Choose Another File
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-bg border border-line space-y-4">
              <div className="text-ink font-bold text-base border-b border-line pb-3">
                Select Target Format
              </div>

              {availableTargets.length === 0 ? (
                <div className="p-4 bg-surface text-accent text-xs">
                  No verified browser-local conversions available for {detectedFormat.name}.
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-muted">Convert To:</label>
                  <select
                    value={selectedTargetId}
                    onChange={(e) => {
                      resetResults();
                      setSelectedTargetId(e.target.value);
                    }}
                    className="w-full px-3 py-2.5 border border-line bg-bg text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    {availableTargets.map((target) => (
                      <option key={target.id} value={target.id}>
                        {target.name} (.{target.extension})
                      </option>
                    ))}
                  </select>

                  {activeDef && (
                    <div className="p-4 bg-surface border-l-2 border-accent space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-ink">
                          {activeDef.inputExtension.toUpperCase()} &rarr; {activeDef.outputExtension.toUpperCase()}
                        </span>
                        <span className="font-mono font-semibold capitalize text-accent">{activeDef.fidelity}</span>
                      </div>
                      <p className="text-muted">{activeDef.lossinessExplanation}</p>
                      {activeDef.limitations.length > 0 && (
                        <div className="text-muted">
                          <strong className="text-ink">Note:</strong> {activeDef.limitations[0]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 bg-bg border border-line flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="text-ink font-bold text-base border-b border-line pb-3">
                  Security &amp; Integrity Guarantees
                </div>
                <ul className="space-y-1.5 text-xs text-muted list-disc list-inside">
                  <li>100% Client-Side: File bytes never leave this browser session.</li>
                  <li>Security Sanitization: Path traversal, XXE, and script injection blocked.</li>
                  <li>Authentic Transformation: Validated headers and MIME types.</li>
                </ul>
              </div>

              <button
                onClick={handleConvert}
                disabled={isProcessing || !selectedTargetId}
                className="w-full py-3 px-4 bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-bold text-sm transition-colors"
              >
                {isProcessing ? processingStage || 'Processing...' : 'Execute Conversion'}
              </button>
            </div>
          </div>

          {resultOutput && resultUrl && (
            <div className="p-6 bg-bg border border-accent space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-line pb-4">
                <span className="text-accent font-bold text-lg">Conversion Successful</span>
                <span className="font-mono tabular-nums text-xs font-semibold text-muted">
                  Latency: {elapsedTimeMs}ms • 100% In-Browser
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-surface text-xs">
                <div>
                  <span className="text-muted block">Input Format</span>
                  <strong className="font-mono text-ink text-sm uppercase">{detectedFormat.extension}</strong>
                </div>
                <div>
                  <span className="text-muted block">Input Size</span>
                  <strong className="font-mono tabular-nums text-ink text-sm">{(file.size / 1024).toFixed(1)} KB</strong>
                </div>
                <div>
                  <span className="text-muted block">Output Format</span>
                  <strong className="font-mono text-ink text-sm uppercase">{selectedTargetId}</strong>
                </div>
                <div>
                  <span className="text-muted block">Output Size</span>
                  <strong className="font-mono tabular-nums text-ink text-sm">{(resultOutput.sizeBytes / 1024).toFixed(1)} KB</strong>
                </div>
              </div>

              {resultOutput.warnings.length > 0 && (
                <div className="space-y-1">
                  {resultOutput.warnings.map((w, i) => (
                    <div key={i} className="p-3 bg-surface border-l-2 border-accent text-ink text-xs">
                      {w}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-surface">
                <div className="text-sm">
                  <p className="font-bold text-ink">{resultOutput.filename}</p>
                  <p className="font-mono tabular-nums text-xs text-muted">{(resultOutput.sizeBytes / 1024).toFixed(1)} KB</p>
                </div>
                <a
                  href={resultUrl}
                  download={resultOutput.filename}
                  className="w-full sm:w-auto px-5 py-2.5 bg-accent hover:bg-accent-hover text-white font-bold text-sm text-center"
                >
                  Download Converted File
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-line pb-3">
          <h2 className="font-bold text-ink text-base">Format Explorer &amp; Conversion Matrix</h2>
          <span className="font-mono text-xs text-muted font-medium">Single Registry of Truth</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            aria-label="Search supported conversion formats"
            placeholder="Search formats e.g. SVG, CSV, EPUB, TAR..."
            value={explorerSearch}
            onChange={(e) => setExplorerSearch(e.target.value)}
            className="flex-1 px-3 py-2 border border-line text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <select
            aria-label="Filter conversions by category"
            value={explorerCategory}
            onChange={(e) => setExplorerCategory(e.target.value as ConversionCategory | 'all')}
            className="px-3 py-2 border border-line bg-bg text-xs font-semibold text-ink"
          >
            <option value="all">All Categories</option>
            <option value="archive">Archives</option>
            <option value="data">Data &amp; Spreadsheets</option>
            <option value="vector">Vector Graphics</option>
            <option value="ebook">eBooks</option>
            <option value="image">Images &amp; PDF</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-line bg-surface text-ink font-semibold">
                <th className="py-2.5 px-3">Conversion</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Engine</th>
                <th className="py-2.5 px-3">Fidelity</th>
                <th className="py-2.5 px-3">Execution</th>
                <th className="py-2.5 px-3">Explanation &amp; Limitations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-muted">
              {filteredConversions.map((conv) => (
                <tr key={conv.id} className="hover:bg-surface">
                  <td className="py-2.5 px-3 font-mono font-bold text-ink">
                    {conv.inputExtension.toUpperCase()} &rarr; {conv.outputExtension.toUpperCase()}
                  </td>
                  <td className="py-2.5 px-3 capitalize">{conv.category}</td>
                  <td className="py-2.5 px-3 font-mono">{conv.engineId}</td>
                  <td className="py-2.5 px-3 capitalize font-medium">{conv.fidelity}</td>
                  <td className="py-2.5 px-3 text-accent font-semibold">100% Local</td>
                  <td className="py-2.5 px-3 max-w-xs truncate" title={conv.lossinessExplanation}>
                    {conv.lossinessExplanation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
