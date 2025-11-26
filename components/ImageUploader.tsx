import React, { useRef } from 'react';

interface ImageUploaderProps {
  image: string | null;
  onImageUpload: (base64: string) => void;
  label: string;
  description: string;
  active: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  image, 
  onImageUpload, 
  label, 
  description,
  active 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageUpload(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!active) return;

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onImageUpload(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const borderClass = active 
    ? "border-indigo-500 bg-indigo-50/50 ring-4 ring-indigo-100" 
    : "border-gray-300 bg-gray-50";

  return (
    <div 
      className={`relative w-full h-80 rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center overflow-hidden group cursor-pointer ${borderClass}`}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
      onDrop={handleDrop}
      onClick={() => active && fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange}
      />

      {image ? (
        <div className="w-full h-full relative">
          <img 
            src={image} 
            alt="Preview" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <p className="text-white font-medium flex items-center">
              <i className="fas fa-sync-alt mr-2"></i> 변경하기
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center p-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors ${active ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-400'}`}>
            <i className="fas fa-cloud-upload-alt text-2xl"></i>
          </div>
          <h3 className={`text-lg font-bold mb-2 ${active ? 'text-gray-800' : 'text-gray-400'}`}>
            {label}
          </h3>
          <p className="text-sm text-gray-500 mb-4 max-w-[200px] mx-auto">
            {description}
          </p>
          {active && (
            <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-medium text-gray-600 shadow-sm">
              클릭하여 업로드
            </span>
          )}
        </div>
      )}
    </div>
  );
};
