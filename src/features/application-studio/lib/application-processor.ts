import {
  processImageLocally,
  loadImageElement,
} from '../../image-studio/lib/image-processor';
import { ProcessingResult } from '../../image-studio/types';
import {
  ApplicationPreset,
  ApplicationProcessingOptions,
  ComplianceReport,
} from '../types';
import { calculateCenterCrop } from './aspect-math';
import { validatePresetCompliance } from './presets';

export interface ApplicationResult extends ProcessingResult {
  preset: ApplicationPreset;
  compliance: ComplianceReport;
  fittingMode: 'center-crop' | 'pad-white';
}

export async function getImageIntrinsicDimensions(
  blob: Blob
): Promise<{ width: number; height: number }> {
  if (typeof createImageBitmap !== 'undefined') {
    try {
      const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
      const dims = { width: bmp.width, height: bmp.height };
      bmp.close();
      return dims;
    } catch {}
  }

  const img = await loadImageElement(blob);
  return {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
  };
}

/**
 * Processes or inspects an image against an official application preset in a single pass.
 */
export async function processApplicationImage(
  options: ApplicationProcessingOptions
): Promise<ApplicationResult> {
  const {
    sourceBlob,
    preset,
    fittingMode,
    customWidth,
    customHeight,
    targetSizeKb,
    allowDimensionReductionForTarget = false,
    onProgress,
    signal,
  } = options;

  if (preset.mode === 'checker-only') {
    onProgress?.('Inspecting technical properties of original photo (Checker Mode)...');
    const { width, height } = await getImageIntrinsicDimensions(sourceBlob);
    const compliance = validatePresetCompliance(
      {
        width,
        height,
        sizeBytes: sourceBlob.size,
        format: sourceBlob.type || 'image/jpeg',
      },
      preset
    );

    return {
      blob: sourceBlob,
      url: URL.createObjectURL(sourceBlob),
      width,
      height,
      sizeBytes: sourceBlob.size,
      format: (sourceBlob.type as ProcessingResult['format']) || 'image/jpeg',
      processingTimeMs: 0,
      targetSizeAchieved: true,
      preset,
      compliance,
      fittingMode,
    };
  }

  onProgress?.('Inspecting original image dimensions...');
  const { width: srcWidth, height: srcHeight } = await getImageIntrinsicDimensions(sourceBlob);

  const targetWidth =
    customWidth ||
    preset.pixelDimensions.exactWidth ||
    preset.pixelDimensions.minWidth ||
    (preset.aspectRatio.width && preset.aspectRatio.height
      ? Math.round(600 * (preset.aspectRatio.width / preset.aspectRatio.height))
      : 600);

  const targetHeight =
    customHeight ||
    preset.pixelDimensions.exactHeight ||
    preset.pixelDimensions.minHeight ||
    600;

  const effectiveTargetKb = targetSizeKb || preset.defaultTargetKb;
  const compression = {
    format: preset.recommendedOutputFormat,
    quality: 0.85,
    targetSizeKb: effectiveTargetKb || null,
    allowDimensionReductionForTarget,
  };

  let baseResult: ProcessingResult;

  if (fittingMode === 'pad-white') {
    onProgress?.(`Padding & optimizing onto ${targetWidth}×${targetHeight} white canvas...`);
    baseResult = await processImageLocally({
      sourceBlob,
      crop: { enabled: false, x: 0, y: 0, width: srcWidth, height: srcHeight },
      resize: { enabled: false, width: targetWidth, height: targetHeight, maintainAspectRatio: true },
      padWhite: { width: targetWidth, height: targetHeight },
      compression,
      onProgress,
      signal,
    });
  } else {
    onProgress?.(`Calculating center crop for ${targetWidth}×${targetHeight}...`);
    const cropBox = calculateCenterCrop(srcWidth, srcHeight, targetWidth, targetHeight);
    onProgress?.('Rendering cropped image and optimizing file size...');
    baseResult = await processImageLocally({
      sourceBlob,
      crop: { enabled: true, ...cropBox },
      resize: { enabled: true, width: targetWidth, height: targetHeight, maintainAspectRatio: false },
      compression,
      onProgress,
      signal,
    });
  }

  const compliance = validatePresetCompliance(
    {
      width: baseResult.width,
      height: baseResult.height,
      sizeBytes: baseResult.sizeBytes,
      format: baseResult.format,
    },
    preset
  );

  return {
    ...baseResult,
    preset,
    compliance,
    fittingMode,
  };
}
