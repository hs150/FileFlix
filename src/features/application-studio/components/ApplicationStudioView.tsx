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
  TECHNICAL_PASS: { label: 'Pass', cls: 'text-ink' },
  TECHNICAL_FAIL: { label: 'Fail', cls: 'text-accent underline' },
  NOT_SPECIFIED: { label: 'Not Specified', cls: 'text-muted' },
  UNVERIFIED_VISUAL: { label: 'Unverified Visual', cls: 'text-muted' },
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
    a.download = `fileflix-${activePreset.id}-${Date.now()}.${result.format === 'image/png' ? 'png' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const lines = [
      'FILEFLIX APPLICATION TECHNICAL COMPLIANCE REPORT',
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Application Studio</h1>
          <p className="text-sm text-muted mt-1 max-w-2xl">
            Prepare photographs and signatures against verified official requirements. Validates technical boundaries, separates official rules from visual checks, and preserves original images.
          </p>
        </div>
        <Link href="/image-studio" className="text-xs font-semibold text-accent hover:underline">
          Switch to Freeform Image Studio &rarr;
        </Link>
      </div>

      <div className="bg-bg border border-line p-6 space-y-6">
        <div>
          <label className="block text-sm font-bold text-ink mb-2">
            Select Official Application Profile
          </label>
          <select
            value={selectedPresetId}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full bg-bg border border-line px-4 py-3 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-accent"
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

        <div className="bg-surface p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider block">
                {activePreset.country} • {activePreset.issuingAuthority}
                {activePreset.mode === 'checker-only' ? ' • Checker-Only Mode' : ''}
              </span>
              <div className="text-sm font-bold text-ink mt-0.5">{activePreset.applicationName}</div>
            </div>
            {activePreset.officialSourceUrl && (
              <a
                href={activePreset.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-accent hover:underline bg-bg px-3 py-1.5 border border-line w-fit"
              >
                Official Primary Source &rarr;
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-muted block">Mandatory Pixel Dimensions</span>
              <span className="font-mono tabular-nums font-bold text-ink text-sm">
                {activePreset.pixelDimensions.isSpecified
                  ? activePreset.pixelDimensions.officialDescription
                  : 'Official requirement not specified'}
              </span>
              {activePreset.aspectRatio.isSpecified && (
                <span className="text-muted block text-[11px] mt-0.5">
                  Aspect ratio: {activePreset.aspectRatio.description}
                </span>
              )}
            </div>
            <div>
              <span className="text-muted block">Physical Dimensions</span>
              <span className="font-mono tabular-nums font-bold text-ink text-sm">
                {activePreset.physicalDimensions?.isSpecified
                  ? activePreset.physicalDimensions.officialDescription
                  : 'Not specified'}
              </span>
            </div>
            <div>
              <span className="text-muted block">Allowed File Size</span>
              <span className="font-mono tabular-nums font-bold text-ink text-sm">{activePreset.fileSize.officialDescription}</span>
            </div>
            <div>
              <span className="text-muted block">Rule Verification</span>
              <span className="font-mono font-semibold text-accent block mt-0.5">
                Verified {activePreset.verificationDate}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-line text-xs">
            {activePreset.warningNotice && (
              <div className="bg-bg text-accent p-3 border border-accent font-medium">{activePreset.warningNotice}</div>
            )}
            <div className="text-[11px] text-muted bg-bg p-3 border border-line">
              <strong className="text-ink">Official Scope &amp; Limitations: </strong>
              {activePreset.scopeAndLimitations}
            </div>
          </div>
        </div>

        {activePreset.mode === 'checker-only' ? (
          <div className="bg-surface p-4 border-l-2 border-accent text-xs text-ink space-y-1">
            <div className="font-bold text-accent">Inspection Mode Active</div>
            <p className="leading-relaxed text-muted">
              Software transformations are disabled for this profile.{' '}
              {activePreset.id === 'us-passport-renewal'
                ? 'U.S. Passport Renewal rules strictly prohibit digitally edited photos.'
                : `${activePreset.displayName} specifies physical requirements, while digital constraints depend on external consular portals.`}{' '}
              FileFlix inspects technical file properties without generating an altered submit file.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">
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
                    className={`p-3 border text-left transition-colors ${
                      fittingMode === modeKey
                        ? 'border-accent bg-surface'
                        : 'border-line hover:border-ink bg-bg'
                    }`}
                  >
                    <div className="font-bold text-ink text-xs mb-1">{title}</div>
                    <p className="text-[11px] text-muted">{desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                Target File Size (KB)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={activePreset.fileSize.minBytes ? Math.ceil(activePreset.fileSize.minBytes / 1024) : 1}
                  max={activePreset.fileSize.maxBytes ? Math.floor(activePreset.fileSize.maxBytes / 1024) : 10000}
                  value={targetKb}
                  onChange={(e) => setTargetKb(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full bg-bg border border-line px-4 py-2.5 text-sm font-mono tabular-nums font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <span className="absolute right-4 top-2.5 text-xs font-mono font-bold text-muted">KB</span>
              </div>
              <p className="text-[11px] text-muted">
                Official constraint: {activePreset.fileSize.officialDescription}
              </p>
            </div>
          </div>
        )}

        {activePreset.id === 'custom-application' && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-surface border border-line">
            <label className="block">
              <span className="block text-xs font-bold text-ink mb-1">Custom Width (px)</span>
              <input
                type="number"
                value={customWidth}
                onChange={(e) => setCustomWidth(Math.max(50, parseInt(e.target.value) || 50))}
                className="w-full bg-bg border border-line px-3 py-2 text-sm font-mono tabular-nums text-ink"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-bold text-ink mb-1">Custom Height (px)</span>
              <input
                type="number"
                value={customHeight}
                onChange={(e) => setCustomHeight(Math.max(50, parseInt(e.target.value) || 50))}
                className="w-full bg-bg border border-line px-3 py-2 text-sm font-mono tabular-nums text-ink"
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
          <div className="bg-bg border border-line p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-ink">{sourceMetadata.name}</div>
              <div className="text-xs font-mono tabular-nums text-muted">
                {sourceMetadata.width} × {sourceMetadata.height} px • {formatBytes(sourceMetadata.sizeBytes)} •{' '}
                {sourceMetadata.format.replace('image/', '').toUpperCase()}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                disabled={isProcessing}
                className="px-4 py-2 text-xs font-semibold text-ink bg-bg border border-line hover:border-accent"
              >
                Upload Different File
              </button>
              <button
                type="button"
                onClick={handleProcess}
                disabled={isProcessing}
                className="px-6 py-2.5 text-xs font-bold text-white bg-accent hover:bg-accent-hover disabled:opacity-50"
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
            <div className="bg-surface border border-accent text-accent p-4 text-xs font-medium">{errorMessage}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-bg border border-line p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-ink uppercase">
                <span>Original Image (Preserved)</span>
                <span className="font-mono tabular-nums font-normal text-muted">
                  {sourceMetadata.width} × {sourceMetadata.height} px
                </span>
              </div>
              <div className="h-64 bg-surface flex items-center justify-center overflow-hidden p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sourceMetadata.objectUrl} alt="Original application file" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-muted">
                <span>File size: {formatBytes(sourceMetadata.sizeBytes)}</span>
                <span>Format: {sourceMetadata.format.replace('image/', '').toUpperCase()}</span>
              </div>
            </div>

            <div className="bg-bg border border-line p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-ink uppercase">
                <span>{activePreset.mode === 'checker-only' ? 'Inspected Photo' : 'Processed Output'}</span>
                {result && (
                  <span className="font-mono tabular-nums text-accent font-bold">
                    {result.width} × {result.height} px
                  </span>
                )}
              </div>
              <div className="h-64 bg-surface flex items-center justify-center overflow-hidden p-2">
                {result ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={result.url} alt="Processed application file" className="max-h-full max-w-full object-contain" />
                ) : (
                  <p className="text-xs text-muted text-center">
                    Click &ldquo;
                    {activePreset.mode === 'checker-only' ? 'Inspect Photo Compliance' : 'Apply Official Preset'}
                    &rdquo; to analyze
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-muted">
                {result ? (
                  <>
                    <span className="font-semibold text-ink">
                      Output: {formatBytes(result.sizeBytes)} ({result.processingTimeMs} ms)
                    </span>
                    <span className="font-semibold text-ink">
                      Format: {result.format.replace('image/', '').toUpperCase()}
                    </span>
                  </>
                ) : (
                  <span className="text-muted">Waiting for processing...</span>
                )}
              </div>
            </div>
          </div>

          {result && (
            <div className="bg-bg border border-line p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
                <div>
                  <h3 className="text-base font-bold text-ink">{result.compliance.verdictTitle}</h3>
                  <p className="text-xs text-muted">{result.compliance.verdictDescription}</p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="px-3.5 py-2 text-xs font-semibold text-ink bg-bg border border-line hover:border-accent"
                  >
                    Export Compliance Report (.txt)
                  </button>
                  {activePreset.mode === 'checker-only' ? (
                    <a
                      href={activePreset.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2 text-xs font-bold text-white bg-accent hover:bg-accent-hover"
                    >
                      Open Official Portal &rarr;
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="px-5 py-2 text-xs font-bold text-white bg-accent hover:bg-accent-hover"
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
                    <div key={item.id} className="p-3.5 border border-line bg-bg text-xs space-y-1.5">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-ink">{item.name}</span>
                        <span className={`font-mono text-[11px] font-bold ${badge.cls}`}>{badge.label}</span>
                      </div>
                      <div className="text-muted text-[11px] space-y-0.5">
                        <div>
                          Actual: <strong className="font-mono tabular-nums text-ink">{item.actual}</strong>
                        </div>
                        <div>Expected: {item.expected}</div>
                        {item.notes && <div className="text-[10px] text-muted italic">{item.notes}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-surface p-4 border-l-2 border-accent text-muted space-y-1.5">
                  <div className="font-bold text-accent">Visual Requirements &amp; Biometric Notice</div>
                  <p>{result.compliance.unverifiedVisualNotice}</p>
                  {result.compliance.uneditedPhotoWarning && (
                    <p className="font-medium text-accent">{result.compliance.uneditedPhotoWarning}</p>
                  )}
                  {result.compliance.reVerificationNotice && (
                    <p className="font-medium text-ink">{result.compliance.reVerificationNotice}</p>
                  )}
                </div>

                {result.compliance.fileFixRecommendations.length > 0 && (
                  <div className="bg-bg p-4 border border-line space-y-1.5">
                    <div className="font-bold text-ink">
                      FileFlix Operational Recommendations (Distinct from Official Rules):
                    </div>
                    <ul className="list-disc list-inside text-muted space-y-1">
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
