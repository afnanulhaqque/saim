import React, { useRef, useState } from 'react';

interface ImageInputProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  uploadFolder?: string; // e.g. 'projects', 'certificates', etc.
}

const getDriveDirectLink = (url: string) => {
  // Extract file ID from Google Drive link
  const match = url.match(/(?:\/d\/|id=|\/file\/d\/|open\?id=)([\w-]{25,})/);
  const id = match ? match[1] : null;
  return id ? `https://drive.google.com/uc?export=view&id=${id}` : url;
};

export const ImageInput: React.FC<ImageInputProps> = ({ value, onChange, label = 'Image', uploadFolder = 'uploads' }) => {
  const [preview, setPreview] = useState<string | undefined>(value);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [driveLink, setDriveLink] = useState('');

  // Local file upload handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPEG, etc.)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }
    setUploading(true);
    try {
      // Dynamic import to avoid circular deps
      const { supabase } = await import('../../lib/supabase');
      const fileExt = file.name.split('.').pop();
      const fileName = `${uploadFolder}_${Date.now()}.${fileExt}`;
      const filePath = `${uploadFolder}/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('uploads').upload(filePath, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(filePath);
      setPreview(publicUrl);
      onChange(publicUrl);
    } catch (err) {
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Google Drive link handler (now uploads to Supabase)
  const handleDriveLink = async () => {
    if (!driveLink) return;
    setUploading(true);
    try {
      const directUrl = getDriveDirectLink(driveLink);
      // Fetch image as blob
      const response = await fetch(directUrl);
      if (!response.ok) throw new Error('Failed to fetch image from Google Drive');
      const blob = await response.blob();
      // Upload to Supabase
      const fileExt = blob.type.split('/').pop() || 'jpg';
      const fileName = `${uploadFolder}_${Date.now()}.${fileExt}`;
      const filePath = `${uploadFolder}/${fileName}`;
      const { supabase } = await import('../../lib/supabase');
      const { error: uploadError } = await supabase.storage.from('uploads').upload(filePath, blob);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('uploads').getPublicUrl(filePath);
      setPreview(publicUrl);
      onChange(publicUrl);
    } catch (err) {
      // Fallback: just use the direct link if upload fails
      setPreview(getDriveDirectLink(driveLink));
      onChange(getDriveDirectLink(driveLink));
      alert('Upload to Supabase failed. Using direct Google Drive link.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-medium text-white mb-1">{label}</label>
      <div className="flex gap-2 items-center">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          disabled={uploading}
          className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <span className="text-gray-400">or</span>
        <input
          type="text"
          placeholder="Google Drive Image Link"
          value={driveLink}
          onChange={e => setDriveLink(e.target.value)}
          className="w-64 px-2 py-1 rounded border border-gray-300 text-black"
        />
        <button
          type="button"
          onClick={handleDriveLink}
          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Use Link'}
        </button>
      </div>
      {preview && (
        <div className="mt-2">
          <img src={preview} alt="Preview" className="max-h-40 rounded border border-gray-300" />
        </div>
      )}
    </div>
  );
};

export default ImageInput; 