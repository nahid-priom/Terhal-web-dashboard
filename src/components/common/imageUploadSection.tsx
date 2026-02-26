import Image from 'next/image';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import ReactCrop, { type Crop, type PixelCrop } from 'react-image-crop';
import { Dialog, DialogContent, DialogPortal } from '@/components/common/dialog';
import { Spinner } from '@/components/common/loading';
import { PlusOutline } from '@/components/icons';
import { TrashIcon } from '@/components/icons/Icons';
import { buildFilterString, CROP_STYLES, DEFAULT_PRESET, getCroppedBlob, PRESETS } from '@/utils/imageUploadUtils';
import CropModal from './CropModal';

const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  images,
  onUpload,
  onContainerClick,
  fileInputRef,
  loading,
  onDelete,
  onReplace,
}) => {
  const [previewMedia, setPreviewMedia] = useState<string | null>(null);
  const [editingFile, setEditingFile] = useState<any | null>(null);

  const handleCardClick = (file: any) => {
    const fileSrc: string = typeof file === 'string' ? file : file?.filePath;
    const type: 'image' | 'video' = file?.type || (fileSrc?.match(/\.(mp4|webm|ogg)$/) ? 'video' : 'image');
    if (type === 'video') setPreviewMedia(fileSrc);
    else setEditingFile(file);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onUpload(files);
      event.target.value = '';
    }
  };

  // Relay to parent — parent handles delete + re-upload
  const handleEditDone = (editedFile: File, originalFile: any) => {
    setEditingFile(null);
    onReplace(editedFile, originalFile);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {images.map((file: any, i) => {
          const fileSrc: string = typeof file === 'string' ? file : file?.filePath;
          const type: 'image' | 'video' = file?.type || (fileSrc?.match(/\.(mp4|webm|ogg)$/) ? 'video' : 'image');
          const isLast = i === images.length - 1;

          return (
            <div key={i}
              className="relative flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB] group"
              onClick={() => handleCardClick(file)}
            >
              {type === 'video' ? (
                <video src={fileSrc} className="size-2/3 rounded-[10px] object-cover" />
              ) : (
                <Image src={fileSrc} alt={`File ${i + 1}`} width={100} height={100} unoptimized
                  className="size-full rounded-lg object-cover" />
              )}

              {isLast && loading && <div className="absolute inset-0 rounded-lg bg-gray-300/60" />}
              {isLast && loading && (
                <div className="absolute inset-0 flex items-center justify-center"><Spinner /></div>
              )}

              {type === 'image' && !loading && (
                <div className="absolute inset-0 rounded-lg bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                  <span className="text-white text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity select-none">Edit</span>
                </div>
              )}

              <div className="absolute right-1 top-1">
                <button type="button"
                  onClick={e => { e.stopPropagation(); onDelete(file); }}
                  className="flex size-6 items-center justify-center rounded-full bg-gray-300 p-1.5 text-white hover:bg-red-400 transition-colors hover:cursor-pointer"
                >
                  <TrashIcon borderColor="#000" />
                </button>
              </div>
            </div>
          );
        })}

        <div className="flex flex-col items-center justify-center">
          <div
            className="flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] hover:border-primary-400 hover:bg-primary-50 transition-colors hover:cursor-pointer"
            onClick={onContainerClick}
          >
            <input ref={fileInputRef} onChange={handleFileChange} type="file" hidden multiple
              accept="image/png, image/jpeg, image/webp, video/mp4, video/webm, video/ogg" />
            <PlusOutline />
          </div>
        </div>
      </div>

      <p className="mt-2 text-left text-xs text-gray-500">Upload images or videos (multiple files allowed)</p>
      <p className="mt-1 text-left text-xs text-gray-500">
        Images: PNG, JPG, JPEG (up to 10 MB).<br />Videos: up to 50 MB each, max 3.
      </p>
      <p className="mt-1 text-left text-xs text-gray-400">Click on an image to crop & apply filters.</p>

      {/* Video preview */}
      <Dialog open={!!previewMedia} onOpenChange={() => setPreviewMedia(null)}>
        <DialogPortal>
          <DialogContent className="max-w-full bg-white">
            {previewMedia && (
              <div className="flex items-center justify-center">
                <video src={previewMedia} controls className="max-h-[90vh] rounded-lg" />
              </div>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>

      {/* Crop / filter modal */}
      {editingFile && (
        <CropModal
          file={editingFile}
          onDone={handleEditDone}
          onCancel={() => setEditingFile(null)}
        />
      )}
    </div>
  );
};

export default ImageUploadSection;