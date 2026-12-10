import { describe, it, expect } from 'vitest';
import {
  SUPPORTED_FILE_FORMATS,
  UNIVERSAL_CONVERSION_REGISTRY,
  getAvailableOutputsForFormat,
  findConversionDefinition,
} from '@/features/conversion-engine/core/conversion-registry';

describe('Conversion Capability Registry', () => {
  it('contains comprehensive metadata for all registered conversions', () => {
    expect(UNIVERSAL_CONVERSION_REGISTRY.length).toBeGreaterThanOrEqual(20);

    for (const def of UNIVERSAL_CONVERSION_REGISTRY) {
      expect(def.id).toBeTruthy();
      expect(def.inputFormat).toBeTruthy();
      expect(def.outputFormat).toBeTruthy();
      expect(def.inputExtension).toBeTruthy();
      expect(def.outputExtension).toBeTruthy();
      expect(def.engineId).toBeTruthy();
      expect(def.executionMode).toBe('browser');
      expect(Array.isArray(def.limitations)).toBe(true);
      expect(def.lossinessExplanation).toBeTruthy();
      expect(['supported', 'experimental', 'planned']).toContain(def.status);
    }
  });

  it('guarantees all registered conversions run 100% browser-locally', () => {
    for (const def of UNIVERSAL_CONVERSION_REGISTRY) {
      expect(def.executionMode).toBe('browser');
      expect(def.status).toBe('supported');
      expect(def.maxInputBytes).toBeGreaterThan(0);
    }
  });

  it('correctly maps supported outputs for JPEG, PNG, and PDF', () => {
    const jpegTargets = getAvailableOutputsForFormat('jpeg').map((c) => c.mime);
    expect(jpegTargets).toContain('image/png');
    expect(jpegTargets).toContain('image/webp');
    expect(jpegTargets).toContain('application/pdf');
    expect(jpegTargets).not.toContain('video/mp4');

    const pngTargets = getAvailableOutputsForFormat('png').map((c) => c.mime);
    expect(pngTargets).toContain('image/jpeg');
    expect(pngTargets).toContain('image/webp');
    expect(pngTargets).toContain('application/pdf');

    const pdfTargets = getAvailableOutputsForFormat('pdf').map((c) => c.mime);
    expect(pdfTargets).toContain('image/jpeg');
    expect(pdfTargets).toContain('image/png');
    expect(pdfTargets).not.toContain('image/webp');
  });

  it('rejects unsupported or unverified conversions and looks up valid pairs', () => {
    expect(findConversionDefinition('jpeg', 'mp4')).toBeUndefined();
    expect(findConversionDefinition('pdf', 'xlsx')).toBeUndefined();
    expect(findConversionDefinition('png', 'txt')).toBeUndefined();

    const pngToJpg = findConversionDefinition('png', 'jpeg');
    expect(pngToJpg).toBeDefined();
    expect(pngToJpg?.fidelity).toBe('lossy');

    const jpgToPdf = findConversionDefinition('jpeg', 'pdf');
    expect(jpgToPdf).toBeDefined();
    expect(SUPPORTED_FILE_FORMATS.length).toBeGreaterThan(15);
  });
});
