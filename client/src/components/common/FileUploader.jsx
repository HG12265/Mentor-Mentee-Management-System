import React, { useRef } from 'react';
import { UploadCloud, FileText, X } from 'lucide-react';

export const FileUploader = ({
  file,
  onFileSelect,
  accept = '.pdf,.png,.jpg,.jpeg',
  label = 'Upload Certificate / Document',
  helperText = 'PDF, PNG, or JPG up to 5MB'
}) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
          {label}
        </label>
      )}
      {!file ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-brand-500 rounded-lg p-6 text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-brand-50/20"
        >
          <UploadCloud className="mx-auto h-8 w-8 text-slate-400 mb-2" />
          <p className="text-sm font-medium text-slate-700">Click to upload file</p>
          <p className="text-xs text-slate-400 mt-1">{helperText}</p>
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="flex items-center justify-between border border-slate-200 bg-white rounded-lg p-3 shadow-2xs">
          <div className="flex items-center gap-3 truncate">
            <FileText className="h-6 w-6 text-brand-600 shrink-0" />
            <div className="truncate">
              <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
              <p className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onFileSelect(null)}
            className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
};
