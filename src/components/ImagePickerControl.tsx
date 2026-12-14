import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, Upload } from 'lucide-react';
import { STUDIO_MEDIA_PRESETS } from '../data/defaultStore';
import { processUploadedImage } from '../utils/imageProcessor';
import { ResilientImage } from './ResilientImage';

interface ImagePickerControlProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
}

export const ImagePickerControl: React.FC<ImagePickerControlProps> = ({
  label,
  value,
  onChange,
}) => {
  const [showGallery, setShowGallery] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState(value.startsWith('data:') ? '' : value);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await processUploadedImage(file);
      onChange(dataUrl);
      setShowGallery(false);
      setShowUrlInput(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-neutral-700">{label}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded cursor-pointer transition-colors"
          >
            <Upload className="w-3 h-3" />
            <span>{uploading ? 'Processing...' : 'Upload'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowGallery((prev) => !prev);
              setShowUrlInput(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded cursor-pointer transition-colors"
          >
            <ImageIcon className="w-3 h-3" />
            <span>Studio</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setUrlDraft(value.startsWith('data:') ? '' : value);
              setShowUrlInput((prev) => !prev);
              setShowGallery(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded cursor-pointer transition-colors"
          >
            <Link2 className="w-3 h-3" />
            <span>URL</span>
          </button>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center gap-3 p-2 border border-neutral-200 rounded-md bg-neutral-50">
        <div className="w-16 h-12 rounded overflow-hidden shrink-0 bg-neutral-200">
          <ResilientImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-neutral-600 truncate">
            {value.startsWith('data:')
              ? 'Uploaded custom photo'
              : value || 'No image selected'}
          </p>
        </div>
      </div>

      {uploadError && (
        <p className="text-xs text-red-600">{uploadError}</p>
      )}

      {showUrlInput && (
        <div className="flex gap-1.5">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://example.com/tshirt.jpg"
            className="flex-1 px-2.5 py-1.5 text-xs border border-neutral-300 rounded outline-none bg-white text-neutral-900"
          />
          <button
            type="button"
            onClick={() => {
              if (urlDraft.trim()) {
                onChange(urlDraft.trim());
                setShowUrlInput(false);
              }
            }}
            className="px-3 py-1.5 text-xs font-semibold bg-neutral-900 text-white rounded cursor-pointer"
          >
            Apply
          </button>
        </div>
      )}

      {showGallery && (
        <div className="grid grid-cols-3 gap-2 p-2 border border-neutral-200 rounded-md bg-white">
          {STUDIO_MEDIA_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onChange(preset.url);
                setShowGallery(false);
              }}
              className={`group relative aspect-[4/3] rounded overflow-hidden border-2 cursor-pointer ${
                value === preset.url ? 'border-blue-600' : 'border-transparent'
              }`}
              title={preset.label}
            >
              <ResilientImage
                src={preset.url}
                alt={preset.label}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
