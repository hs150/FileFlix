'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ImageDropzone } from '@/components/FileDropzone';
import { ImageMetadata } from '../../image-studio/types';
import { formatBytes } from '../../image-studio/lib/image-math';
import { APPLICATION_PRESETS } from '../lib/presets';
import { ApplicationResult, processApplicationImage } from '../lib/application-processor';
import { FittingMode, CheckStatus } from '../types';

const STATUS_BADGE_MAP: Record<CheckStatus, { label: string; cls: string }> = {
  TECHNICAL_PASS: { label: 'Pass', cls: 'text-red-700 bg-red-50 border-red-200' },
  TECHNICAL_FAIL: { label: 'Fail', cls: 'text-white bg-red-600 border-red-600' },
  NOT_SPECIFIED: { label: 'Not Specified', cls: 'text-neutral-600 bg-neutral-100 border-neutral-200' },
  UNVERIFIED_VISUAL: { label: 'Unverified Visual', cls: 'text-red-800 bg-white border-red-300' },
};

export const ApplicationStudioView: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('us-visa-ds160');
  const [fittingMode, setFittingMode] = useState<FittingMode>('center-crop');
  const [targetKb, setTargetKb] = useState<number>(200);
  const [customWidth, setCustomWidth] = useState<number>(600);
  const [customHeight, setCustomHeight] = useState<number>(600);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceMetadata, setSourceMetadata] = useState<ImageMetadata | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ApplicationResult | null>(null);

  const activePreset = APPLICATION_PRESETS.find((p) => p.id === selectedPresetId) || APPLICATION_PRESETS[0];

  const handlePresetChange = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = APPLICATION_PRESETS.find((p) => p.id === presetId) || APPLICATION_PRESETS[0];
    setFittingMode(preset.defaultFittingMode);
    if (preset.defaultTargetKb) setTargetKb(preset.defaultTargetKb);
    if (preset.pixelDimensions.exactWidth && preset.pixelDimensions.exactHeight) {
      setCustomWidth(preset.pixelDimensions.exactWidth);
      setCustomHeight(preset.pixelDimensions.exactHeight);
    }
    setResult(null);
    setErrorMessage(null);
  };

  const handleReset = () => {
    if (sourceMetadata?.objectUrl) URL.revokeObjectURL(sourceMetadata.objectUrl);
    if (result?.url && result.blob !== sourceFile) URL.revokeObjectURL(result.url);
    setSourceFile(null);
    setSourceMetadata(null);
    setResult(null);
    setErrorMessage(null);
    setProgressMessage('');
  };

  const handleProcess = async () => {
    if (!sourceFile || !sourceMetadata) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setProgressMessage(
      activePreset.mode === 'checker-only'
        ? 'Inspecting technical properties (Checker Mode)...'
        : 'Initializing application optimizer...'
    );

    try {
      const processed = await processApplicationImage({
        sourceBlob: sourceFile,
        preset: activePreset,
        fittingMode,
        customWidth: activePreset.id === 'custom-application' ? customWidth : undefined,
        customHeight: activePreset.id === 'custom-application' ? customHeight : undefined,
        targetSizeKb: targetKb > 0 ? targetKb : undefined,
        allowDimensionReductionForTarget: false,
        onProgress: (msg) => setProgressMessage(msg),
      });
      setResult(processed);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Application image processing failed.');
    } finally {
      setIsProcessing(false);
      setProgressMessage('');
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.url;
    a.download = `filefix-${activePreset.id}-${Date.now()}.${result.format === 'image/png' ? 'png' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const lines = [
      'FILEFIX APPLICATION TECHNICAL COMPLIANCE REPORT',
      `Application Profile : ${activePreset.displayName}`,
      `Issuing Authority   : ${activePreset.issuingAuthority}`,
      `Application Name    : ${activePreset.applicationName}`,
      `Operational Mode    : ${activePreset.mode === 'checker-only' ? 'Requirements Checker / Instruction Only' : 'Technical Fitting & Compression'}`,
      `Official Source     : ${activePreset.officialSourceUrl || 'Custom Configured'}`,
      `Verification Date   : ${activePreset.verificationDate}`,
      `VERDICT: ${result.compliance.verdictTitle.toUpperCase()} — ${result.compliance.verdictDescription}`,
      ...result.compliance.items.map(
        (i) => `[${i.status}] ${i.name}: Actual=${i.actual} | Expected=${i.expected}${i.notes ? ` (${i.notes})` : ''}`
      ),
      `Visual Requirements: ${result.compliance.unverifiedVisualNotice}`,
      result.compliance.uneditedPhotoWarning || '',
      result.compliance.reVerificationNotice || '',
      ...result.compliance.fileFixRecommendations.map((r) => `- ${r}`),
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compliance-report-${activePreset.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-red-200 pb-5">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 mb-2">
            Official Government, Visa &amp; Exam Preset Optimizer
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900">Application Studio</h1>
          <p className="text-sm text-neutral-600 mt-1 max-w-2xl">
            Prepare photographs and signatures against verified official requirements. Validates technical boundaries, separates official rules from visual checks, and preserves original images.
          </p>
        </div>
        <Link href="/image-studio" className="text-xs font-semibold text-red-600 hover:underline">
          Switch to Freeform Image Studio &rarr;
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-6">
        <div>
          <label className="block text-sm font-bold text-neutral-900 mb-2">
            Select Official Application Profile
          </label>
          <select
            value={selectedPresetId}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full bg-white border border-neutral-300 rounded-xl px-4 py-3 text-sm font-semibold text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-600"
          >
            <optgroup label="Passports & Visas">
              <option value="us-visa-ds160">U.S. Visa (Form DS-160) — 600×600 to 1200×1200 px, ≤240 KB</option>
              <option value="us-passport-renewal">U.S. Passport Online Renewal (OPR) — Inspection &amp; Checker Mode (54 KB–10 MB)</option>
              <option value="france-schengen-visa">France / Schengen Visa — 35×45 mm ICAO Physical Guidance</option>
            </optgroup>
            <optgroup label="Indian Government Examinations">
              <option value="upsc-generic-photo">UPSC Online (Generic FAQ) — Photograph (350×350 to 1000×1000 px, 20–300 KB)</option>
              <option value="upsc-generic-signature">UPSC Online (Generic FAQ) — Signature (350×350 to 1000×1000 px, 20–300 KB)</option>
              <option value="ssc-cgl-2026-signature">SSC CGL 2026 Examination Notice — Signature (10–20 KB, ~4×2 cm)</option>
              <option value="ssc-chsl-2026-signature">SSC CHSL 2026 Examination Notice — Signature (10–20 KB, ~6×2 cm)</option>
            </optgroup>
            <optgroup label="Custom Profile">
              <option value="custom-application">Custom Dimensions &amp; KB Limits</option>
            </optgroup>
          </select>
        </div>

        <div className="bg-red-50/30 rounded-xl p-5 border border-red-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-red-200 pb-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  {activePreset.country} • {activePreset.issuingAuthority}
                </span>
                {activePreset.mode === 'checker-only' && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-600 text-white">
                    Checker-Only Mode
                  </span>
                )}
              </div>
              <div className="text-sm font-bold text-neutral-900 mt-0.5">{activePreset.applicationName}</div>
            </div>
            {activePreset.officialSourceUrl && (
              <a
                href={activePreset.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-red-600 hover:underline bg-white px-3 py-1.5 rounded-lg border border-red-200 w-fit"
              >
                Official Primary Source &rarr;
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-neutral-500 block">Mandatory Pixel Dimensions</span>
              <span className="font-bold text-neutral-900 text-sm">
                {activePreset.pixelDimensions.isSpecified
                  ? activePreset.pixelDimensions.officialDescription
                  : 'Official requirement not specified'}
              </span>
              {activePreset.aspectRatio.isSpecified && (
                <span className="text-neutral-600 block text-[11px] mt-0.5">
                  Aspect ratio: {activePreset.aspectRatio.description}
                </span>
              )}
            </div>
            <div>
              <span className="text-neutral-500 block">Physical Dimensions</span>
              <span className="font-bold text-neutral-900 text-sm">
                {activePreset.physicalDimensions?.isSpecified
                  ? activePreset.physicalDimensions.officialDescription
                  : 'Not specified'}
              </span>
            </div>
            <div>
              <span className="text-neutral-500 block">Allowed File Size</span>
              <span className="font-bold text-neutral-900 text-sm">{activePreset.fileSize.officialDescription}</span>
            </div>
            <div>
              <span className="text-neutral-500 block">Rule Verification</span>
              <span className="font-semibold text-red-700 bg-white px-2 py-0.5 rounded border border-red-200 inline-block mt-0.5">
                Verified {activePreset.verificationDate}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-red-200 text-xs">
            {activePreset.warningNotice && (
              <div className="bg-red-50 text-red-800 p-3 rounded-lg border border-red-200">{activePreset.warningNotice}</div>
            )}
            <div className="text-[11px] text-neutral-700 bg-white p-3 rounded-lg border border-neutral-200">
              <strong className="text-neutral-900">Official Scope &amp; Limitations: </strong>
              {activePreset.scopeAndLimitations}
            </div>
          </div>
        </div>

        {activePreset.mode === 'checker-only' ? (
          <div className="bg-red-50/40 p-4 rounded-xl border border-red-200 text-xs text-neutral-800 space-y-1">
            <div className="font-bold text-red-700">Inspection Mode Active</div>
            <p className="leading-relaxed">
              Software transformations are disabled for this profile.{' '}
              {activePreset.id === 'us-passport-renewal'
                ? 'U.S. Passport Renewal rules strictly prohibit digitally edited photos.'
                : `${activePreset.displayName} specifies physical requirements, while digital constraints depend on external consular portals.`}{' '}
              FileFix inspects technical file properties without generating an altered submit file.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Aspect Ratio Handling
              </label>
              <div className="grid grid-cols-2 gap-3">
                {([
                  ['center-crop', 'Center Crop', 'Crops outer edges to fill frame. Best for portraits.'],
                  ['pad-white', 'Pad with White', 'Fits full image with white margins. Best for signatures.'],
                ] as const).map(([modeKey, title, desc]) => (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => setFittingMode(modeKey)}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      fittingMode === modeKey
                        ? 'border-red-600 bg-red-50'
                        : 'border-neutral-200 hover:border-red-300 bg-white'
                    }`}
                  >
                    <div className="font-bold text-neutral-900 text-xs mb-1">{title}</div>
                    <p className="text-[11px] text-neutral-600">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Target File Size (KB)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={activePreset.fileSize.minBytes ? Math.ceil(activePreset.fileSize.minBytes / 1024) : 1}
                  max={activePreset.fileSize.maxBytes ? Math.floor(activePreset.fileSize.maxBytes / 1024) : 10000}
                  value={targetKb}
                  onChange={(e) => setTargetKb(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
                <span className="absolute right-4 top-2.5 text-xs font-bold text-neutral-500">KB</span>
              </div>
              <p className="text-[11px] text-neutral-600">
                Official constraint: {activePreset.fileSize.officialDescription}
              </p>
            </div>
          </div>
        )}

        {activePreset.id === 'custom-application' && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-neutral-50 rounded-xl border border-neutral-200">
            <label className="block">
              <span className="block text-xs font-bold text-neutral-700 mb-1">Custom Width (px)</span>
              <input
                type="number"
                value={customWidth}
                onChange={(e) => setCustomWidth(Math.max(50, parseInt(e.target.value) || 50))}
                className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-900"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-bold text-neutral-700 mb-1">Custom Height (px)</span>
              <input
                type="number"
                value={customHeight}
                onChange={(e) => setCustomHeight(Math.max(50, parseInt(e.target.value) || 50))}
                className="w-full bg-white border border-neutral-300 rounded-lg px-3 py-2 text-sm text-neutral-900"
              />
            </label>
          </div>
        )}
      </div>

      {!sourceMetadata ? (
        <ImageDropzone
          onImageLoaded={(meta, file) => {
            setSourceFile(file);
            setSourceMetadata(meta);
            setResult(null);
            setErrorMessage(null);
          }}
          isProcessing={isProcessing}
        />
      ) : (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-neutral-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-neutral-900">{sourceMetadata.name}</div>
              <div className="text-xs text-neutral-600">
                {sourceMetadata.width} × {sourceMetadata.height} px • {formatBytes(sourceMetadata.sizeBytes)} •{' '}
                {sourceMetadata.format.replace('image/', '').toUpperCase()}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:border-red-600 rounded-xl"
              >
                Upload Different File
              </button>
              <button
                type="button"
                onClick={handleProcess}
                disabled={isProcessing}
                className="px-6 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl disabled:opacity-50"
              >
                {isProcessing
                  ? progressMessage || 'Processing...'
                  : activePreset.mode === 'checker-only'
                  ? 'Inspect Photo Compliance'
                  : 'Apply Official Preset'}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-xs">{errorMessage}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-700 uppercase">
                <span>Original Image (Preserved)</span>
                <span className="font-normal text-neutral-500">
                  {sourceMetadata.width} × {sourceMetadata.height} px
                </span>
              </div>
              <div className="h-64 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-center overflow-hidden p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sourceMetadata.objectUrl} alt="Original application file" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex items-center justify-between text-xs text-neutral-600">
                <span>File size: {formatBytes(sourceMetadata.sizeBytes)}</span>
                <span>Format: {sourceMetadata.format.replace('image/', '').toUpperCase()}</span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-neutral-700 uppercase">
                <span>{activePreset.mode === 'checker-only' ? 'Inspected Photo' : 'Processed Output'}</span>
                {result && (
                  <span className="text-red-600 font-bold">
                    {result.width} × {result.height} px
                  </span>
                )}
              </div>
              <div className="h-64 bg-neutral-50 rounded-xl border border-neutral-200 flex items-center justify-center overflow-hidden p-2">
                {result ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={result.url} alt="Processed application file" className="max-h-full max-w-full object-contain" />
                ) : (
                  <p className="text-xs text-neutral-500 text-center">
                    Click &ldquo;
                    {activePreset.mode === 'checker-only' ? 'Inspect Photo Compliance' : 'Apply Official Preset'}
                    &rdquo; to analyze
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-neutral-600">
                {result ? (
                  <>
                    <span className="font-semibold text-neutral-900">
                      Output: {formatBytes(result.sizeBytes)} ({result.processingTimeMs} ms)
                    </span>
                    <span className="font-semibold text-neutral-900">
                      Format: {result.format.replace('image/', '').toUpperCase()}
                    </span>
                  </>
                ) : (
                  <span className="text-neutral-400">Waiting for processing...</span>
                )}
              </div>
            </div>
          </div>

          {result && (
            <div className="bg-white rounded-xl border border-red-200 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
                <div>
                  <h3 className="text-base font-bold text-neutral-900">{result.compliance.verdictTitle}</h3>
                  <p className="text-xs text-neutral-600">{result.compliance.verdictDescription}</p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="px-3.5 py-2 text-xs font-semibold text-neutral-800 bg-white border border-neutral-300 hover:border-red-600 rounded-xl"
                  >
                    Export Compliance Report (.txt)
                  </button>
                  {activePreset.mode === 'checker-only' ? (
                    <a
                      href={activePreset.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl"
                    >
                      Open Official Portal &rarr;
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl"
                    >
                      Download Image
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.compliance.items.map((item) => {
                  const badge = STATUS_BADGE_MAP[item.status];
                  return (
                    <div key={item.id} className="p-3.5 rounded-xl border border-neutral-200 bg-white text-xs space-y-1.5">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-neutral-900">{item.name}</span>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>
                      <div className="text-neutral-600 text-[11px] space-y-0.5">
                        <div>
                          Actual: <strong className="text-neutral-900">{item.actual}</strong>
                        </div>
                        <div>Expected: {item.expected}</div>
                        {item.notes && <div className="text-[10px] text-neutral-500 italic">{item.notes}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-red-50/40 p-4 rounded-xl border border-red-200 text-neutral-700 space-y-1.5">
                  <div className="font-bold text-red-700">Visual Requirements &amp; Biometric Notice</div>
                  <p>{result.compliance.unverifiedVisualNotice}</p>
                  {result.compliance.uneditedPhotoWarning && (
                    <p className="font-medium text-red-800">{result.compliance.uneditedPhotoWarning}</p>
                  )}
                  {result.compliance.reVerificationNotice && (
                    <p className="font-medium text-neutral-800">{result.compliance.reVerificationNotice}</p>
                  )}
                </div>

                {result.compliance.fileFixRecommendations.length > 0 && (
                  <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-1.5">
                    <div className="font-bold text-neutral-900">
                      FileFix Operational Recommendations (Distinct from Official Rules):
                    </div>
                    <ul className="list-disc list-inside text-neutral-600 space-y-1">
                      {result.compliance.fileFixRecommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
