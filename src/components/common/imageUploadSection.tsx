import Image from 'next/image';
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogPortal } from '@/components/common/dialog';
import { Spinner } from '@/components/common/loading';
import { PlusOutline } from '@/components/icons';
import { TrashIcon } from '@/components/icons/Icons';

interface ImageUploadSectionProps {
  images: any[];
  onUpload: (files: FileList) => void;
  onContainerClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  loading: boolean;
  onDelete: (image: any) => void;
}

const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  images,
  onUpload,
  onContainerClick,
  fileInputRef,
  loading,
  onDelete,
}) => {
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'image' | 'video' | null>(null);

  const handleCardClick = (file: any) => {
    const fileSrc = typeof file === 'string' ? file : file?.filePath;
    const type = file?.type || (fileSrc?.match(/\.(mp4|webm|ogg)$/) ? 'video' : 'image');
    setSelectedMedia(fileSrc);
    setSelectedType(type);
  };

  const closeModal = () => {
    setSelectedMedia(null);
    setSelectedType(null);
  };

  // ✅ Handle multi-upload once user finishes selecting files
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      onUpload(files);
      // Reset input value so same files can be re-uploaded later if needed
      event.target.value = '';
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {images.map((file: any, i) => {
          const fileSrc = typeof file === 'string' ? file : file?.filePath;
          const type = file?.type || (fileSrc?.match(/\.(mp4|webm|ogg)$/) ? 'video' : 'image');

          return (
            <div
              key={i}
              className="text-dark relative flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
              onClick={() => handleCardClick(file)}
            >
              {type === 'video' ? (
                <video src={fileSrc} className="size-2/3 rounded-[10px] object-cover" />
              ) : (
                <Image
                  src={fileSrc}
                  alt={`File ${i + 1}`}
                  width={100}
                  height={100}
                  unoptimized
                  className="size-full rounded-lg object-cover"
                />
              )}
              {i == images.length - 1 && loading && <div className='bg-gray-300/60 w-full h-full absolute top-0 left-0 rounded-lg'></div>}
              {i == images.length - 1 && loading && <div className="absolute right-auto top-auto ">
                <Spinner />
              </div>}
              <div className="absolute right-1 top-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(file);
                  }}
                  type='button'
                  className="flex size-6 items-center justify-center rounded-full bg-gray-300 p-1.5 text-white hover:cursor-pointer"
                >
                  <TrashIcon borderColor="#000" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Upload Box */}
        <div className="flex flex-col items-center justify-center">
          <div
            className="flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] hover:cursor-pointer"
            onClick={onContainerClick}
          >
            <input
              ref={fileInputRef}
              onChange={handleFileChange}
              type="file"
              hidden
              multiple
              accept="image/png, image/jpeg, image/webp, video/mp4, video/webm, video/ogg"
            />
            <PlusOutline />

          </div>
        </div>


        {/* Preview Dialog */}
        <Dialog open={!!selectedMedia} onOpenChange={closeModal}>
          <DialogPortal>
            <DialogContent className="max-w-full bg-white">
              {selectedMedia && (
                <div className="flex items-center justify-center">
                  {selectedType === 'video' ? (
                    <video
                      src={selectedMedia}
                      controls
                      className="max-h-[90vh] rounded-lg"
                    />
                  ) : (
                    <Image
                      src={selectedMedia}
                      alt="Selected Media"
                      width={500}
                      height={500}
                      unoptimized
                      className="object-cover"
                    />
                  )}
                </div>
              )}
            </DialogContent>
          </DialogPortal>
        </Dialog>
      </div>
      <p className="mt-2 text-left text-xs text-gray-500">
        Upload images or videos (multiple files allowed)
      </p>
      <p className="mt-1 text-left text-xs text-gray-500">
        Images: PNG, JPG, JPEG (up to 10 MB).
        <br />
        Videos: up to 50 MB each, max 3.
      </p>
    </div>
  );
};

export default ImageUploadSection;
