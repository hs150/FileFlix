'use client';

import React, { useRef, useState } from 'react';
import { validateImageFile } from '@/lib/file-validation/file-signatures';
import { calculateAspectRatio } from '@/features/image-studio/lib/image-math';
import { ImageMetadata } from '@/features/image-studio/types';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  isProcessing?: boolean;
  title: string;
  subtitle: string;
  badgeText?: string;
  errorTitle?: string;
  externalError?: string | null;
  ariaLabel?: string;
  onFilesSelected: (files: File[]) => void | Promise<void>;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  accept,
  multiple = false,
  isProcessing = false,
  title,
  subtitle,
  badgeText = '100% In-Browser Privacy • Zero Server Uploads',
  errorTitle = 'Validation Error',
  externalError = null,
  ariaLabel = 'Upload file',
  onFilesSelected,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    void onFilesSelected(Array.from(fileList));
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 sm:p-10 text-center cursor-pointer transition-colors ${
          isDragging
            ? 'border-red-600 bg-red-50'
            : 'border-neutral-300 hover:border-red-500 bg-white hover:bg-red-50/30'
        } ${isProcessing ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          aria-label={ariaLabel}
        />

        <div className="space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-neutral-900">{title}</h3>
          <p className="text-xs sm:text-sm text-neutral-600">{subtitle}</p>
          <span className="inline-block px-4 py-1.5 rounded-lg text-xs font-semibold bg-red-600 text-white">
            Select File{multiple ? 's' : ''}
          </span>
          {badgeText && <p className="text-[11px] font-medium text-red-700">{badgeText}</p>}
        </div>
      </div>

      {externalError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs space-y-1">
          <p className="font-bold">{errorTitle}</p>
          <p>{externalError}</p>
        </div>
      )}
    </div>
  );
};

interface ImageDropzoneProps {
  onImageLoaded: (metadata: ImageMetadata, file: File) => void;
  isProcessing: boolean;
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({ onImageLoaded, isProcessing }) => {
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setValidationError(null);
    try {
      const { detected } = await validateImageFile(file);
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        onImageLoaded(
          {
            width: img.naturalWidth,
            height: img.naturalHeight,
            sizeBytes: file.size,
            format: detected.mime,
            name: file.name,
            aspectRatio: calculateAspectRatio(img.naturalWidth, img.naturalHeight),
            objectUrl,
          },
          file
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        setValidationError('Failed to decode image data. The file may be corrupt.');
      };
      img.src = objectUrl;
    } catch (err: unknown) {
      setValidationError(err instanceof Error ? err.message : 'Unexpected validation error.');
    }
  };

  return (
    <FileDropzone
      accept="image/jpeg,image/png,image/webp,image/gif"
      isProcessing={isProcessing}
      title="Drop your image here, or click to browse"
      subtitle="Supports JPEG, PNG, WebP, and GIF up to 50 MB"
      ariaLabel="Upload image"
      externalError={validationError}
      onFilesSelected={handleFiles}
    />
  );
};
