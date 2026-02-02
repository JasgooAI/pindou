'use client';

import { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { FILE_LIMITS } from '@/lib/constants';

interface ImageUploaderProps {
  image: string | null;
  onImageChange: (image: string | null) => void;
}

export function ImageUploader({ image, onImageChange }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!FILE_LIMITS.acceptedTypes.includes(file.type)) {
      return '仅支持 JPG、PNG 格式';
    }
    if (file.size > FILE_LIMITS.maxSize) {
      return '图片不能超过 5MB，请压缩后重试';
    }
    return null;
  };

  const handleFile = useCallback(
    (file: File) => {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setError(null);
      const reader = new FileReader();
      reader.onload = (e) => {
        onImageChange(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    },
    [onImageChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleRemove = () => {
    onImageChange(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept={FILE_LIMITS.acceptedExtensions.join(',')}
        onChange={handleFileChange}
        className="hidden"
      />

      {image ? (
        // 预览模式
        <div className="relative">
          <div className="aspect-square max-h-[500px] flex items-center justify-center bg-gray-100 p-4">
            <img
              src={image}
              alt="上传的图片"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={handleClick}
              className="px-3 py-1.5 bg-white/90 hover:bg-white rounded-lg text-sm font-medium text-gray-700 shadow-sm transition-colors"
            >
              重新上传
            </button>
            <button
              onClick={handleRemove}
              className="px-3 py-1.5 bg-red-500/90 hover:bg-red-500 rounded-lg text-sm font-medium text-white shadow-sm transition-colors"
            >
              删除
            </button>
          </div>
        </div>
      ) : (
        // 上传模式
        <div
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            'aspect-square max-h-[500px] flex flex-col items-center justify-center cursor-pointer transition-colors',
            isDragging ? 'bg-pink-50 border-pink-300' : 'bg-gray-50 hover:bg-gray-100',
            'border-2 border-dashed border-gray-300 rounded-xl m-4'
          )}
        >
          <div className="text-6xl mb-4 opacity-50">📷</div>
          <p className="text-gray-600 font-medium mb-2">点击或拖拽上传图片</p>
          <p className="text-sm text-gray-400">支持 JPG、PNG，最大 5MB</p>
        </div>
      )}

      {error && (
        <div className="px-4 py-3 bg-red-50 border-t border-red-100">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
}
