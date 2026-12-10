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
      <div className="text-center space-y-3">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
          Universal Conversion Engine
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
          Convert files locally with <span className="text-red-600">zero server uploads</span>.
        </h1>
        <p className="text-neutral-600 max-w-2xl mx-auto text-sm sm:text-base">
          Transform archives, spreadsheets, vector art, eBooks, images, and documents directly inside your browser.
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
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <p className="font-bold">Conversion Error</p>
          <p>{errorMessage}</p>
        </div>
      )}

      {file && detectedFormat && (
        <div className="space-y-6">
          <div className="p-5 bg-white rounded-xl border border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-neutral-900 text-base">{file.name}</h3>
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 mt-1">
                <span>
                  Detected: <strong className="text-neutral-900">{detectedFormat.name}</strong>
                </span>
                <span>•</span>
                <span>{(file.size / 1024).toFixed(1)} KB</span>
                <span>•</span>
                <span className="text-red-700 font-semibold capitalize">
                  {detectedFormat.confidence.replace('_', ' ')} verified
                </span>
              </div>
            </div>

            <button
              onClick={handleFullReset}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white border border-neutral-300 hover:border-red-600 text-neutral-700"
            >
              Choose Another File
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-white rounded-xl border border-neutral-200 space-y-4">
              <div className="text-neutral-900 font-bold text-base border-b border-neutral-200 pb-3">
                Select Target Format
              </div>

              {availableTargets.length === 0 ? (
                <div className="p-4 rounded-xl bg-red-50 text-red-800 text-xs">
                  No verified browser-local conversions available for {detectedFormat.name}.
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-neutral-700">Convert To:</label>
                  <select
                    value={selectedTargetId}
                    onChange={(e) => {
                      resetResults();
                      setSelectedTargetId(e.target.value);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                  >
                    {availableTargets.map((target) => (
                      <option key={target.id} value={target.id}>
                        {target.name} (.{target.extension})
                      </option>
                    ))}
                  </select>

                  {activeDef && (
                    <div className="p-4 rounded-xl bg-red-50/40 border border-red-200 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-neutral-900">
                          {activeDef.inputExtension.toUpperCase()} &rarr; {activeDef.outputExtension.toUpperCase()}
                        </span>
                        <span className="px-2 py-0.5 rounded-full font-semibold capitalize bg-white border border-red-200 text-red-700">
                          {activeDef.fidelity}
                        </span>
                      </div>
                      <p className="text-neutral-700">{activeDef.lossinessExplanation}</p>
                      {activeDef.limitations.length > 0 && (
                        <div className="text-neutral-600">
                          <strong>Note:</strong> {activeDef.limitations[0]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 bg-white rounded-xl border border-neutral-200 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="text-neutral-900 font-bold text-base border-b border-neutral-200 pb-3">
                  Security &amp; Integrity Guarantees
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-600 list-disc list-inside">
                  <li>100% Client-Side: File bytes never leave this browser session.</li>
                  <li>Security Sanitization: Path traversal, XXE, and script injection blocked.</li>
                  <li>Authentic Transformation: Validated headers and MIME types.</li>
                </ul>
              </div>

              <button
                onClick={handleConvert}
                disabled={isProcessing || !selectedTargetId}
                className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-bold text-sm transition-colors"
              >
                {isProcessing ? processingStage || 'Processing...' : 'Execute Conversion'}
              </button>
            </div>
          </div>

          {resultOutput && resultUrl && (
            <div className="p-6 bg-white rounded-xl border border-red-200 space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                <span className="text-red-700 font-bold text-lg">Conversion Successful</span>
                <span className="text-xs font-semibold px-3 py-1 bg-red-50 text-red-700 rounded-full border border-red-200">
                  Latency: {elapsedTimeMs}ms • 100% In-Browser
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs">
                <div>
                  <span className="text-neutral-500 block">Input Format</span>
                  <strong className="text-neutral-900 text-sm uppercase">{detectedFormat.extension}</strong>
                </div>
                <div>
                  <span className="text-neutral-500 block">Input Size</span>
                  <strong className="text-neutral-900 text-sm">{(file.size / 1024).toFixed(1)} KB</strong>
                </div>
                <div>
                  <span className="text-neutral-500 block">Output Format</span>
                  <strong className="text-neutral-900 text-sm uppercase">{selectedTargetId}</strong>
                </div>
                <div>
                  <span className="text-neutral-500 block">Output Size</span>
                  <strong className="text-neutral-900 text-sm">{(resultOutput.sizeBytes / 1024).toFixed(1)} KB</strong>
                </div>
              </div>

              {resultOutput.warnings.length > 0 && (
                <div className="space-y-1">
                  {resultOutput.warnings.map((w, i) => (
                    <div key={i} className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs">
                      {w}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-red-50/40 rounded-xl border border-red-200">
                <div className="text-sm">
                  <p className="font-bold text-neutral-900">{resultOutput.filename}</p>
                  <p className="text-xs text-neutral-600">{(resultOutput.sizeBytes / 1024).toFixed(1)} KB</p>
                </div>
                <a
                  href={resultUrl}
                  download={resultOutput.filename}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm text-center"
                >
                  Download Converted File
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p-6 bg-white rounded-xl border border-neutral-200 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
          <h3 className="font-bold text-neutral-900 text-base">Format Explorer &amp; Conversion Matrix</h3>
          <span className="text-xs text-neutral-500 font-medium">Single Registry of Truth</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search formats e.g. SVG, CSV, EPUB, TAR..."
            value={explorerSearch}
            onChange={(e) => setExplorerSearch(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-neutral-300 text-xs font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-600"
          />
          <select
            value={explorerCategory}
            onChange={(e) => setExplorerCategory(e.target.value as ConversionCategory | 'all')}
            className="px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs font-semibold text-neutral-800"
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
              <tr className="border-b border-neutral-200 bg-red-50/50 text-neutral-800 font-semibold">
                <th className="py-2.5 px-3">Conversion</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Engine</th>
                <th className="py-2.5 px-3">Fidelity</th>
                <th className="py-2.5 px-3">Execution</th>
                <th className="py-2.5 px-3">Explanation &amp; Limitations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-neutral-700">
              {filteredConversions.map((conv) => (
                <tr key={conv.id} className="hover:bg-red-50/20">
                  <td className="py-2.5 px-3 font-bold text-neutral-900">
                    {conv.inputExtension.toUpperCase()} &rarr; {conv.outputExtension.toUpperCase()}
                  </td>
                  <td className="py-2.5 px-3 capitalize text-neutral-600">{conv.category}</td>
                  <td className="py-2.5 px-3 text-neutral-600">{conv.engineId}</td>
                  <td className="py-2.5 px-3">
                    <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold capitalize bg-neutral-100 text-neutral-700">
                      {conv.fidelity}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                      100% Local
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-neutral-600 max-w-xs truncate" title={conv.lossinessExplanation}>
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
