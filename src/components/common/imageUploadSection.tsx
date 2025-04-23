import Image from 'next/image';
import React, { useState } from 'react';

import { Dialog, DialogContent, DialogPortal } from '@/components/common/dialog';
import { Spinner } from '@/components/common/loading';
import { PlusOutline } from '@/components/icons';
import { TrashIcon } from '@/components/icons/Icons';

interface ImageUploadSectionProps {
  images: string[] | any[];
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onContainerClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  loading: boolean;
  onDelete: (image: string | any) => void;
}

const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  images,
  onUpload,
  onContainerClick,
  fileInputRef,
  loading,
  onDelete,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleCardClick = (image: string | any) => {
    // Handle both string images and image objects with filePath
    const imageSrc = typeof image === 'string' ? image : image?.filePath;
    setSelectedImage(imageSrc);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {images.map((image: any, i) => {
          // Handle both string images and image objects with filePath
          const imageSrc = typeof image === 'string' ? image : image?.filePath;

          return (
            <div
              key={i}
              className="text-dark relative flex size-[88px] cursor-pointer items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] bg-[#F9FAFB]"
            >
              <Image
                src={imageSrc}
                alt={`Image ${i + 1}`}
                width={100}
                height={100}
                unoptimized
                className="size-full rounded-[10px] object-cover"
                onClick={() => handleCardClick(image)}
              />
              <div className="absolute right-1 top-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(image);
                  }}
                  className="flex size-6 items-center justify-center rounded-full bg-gray-300 p-1.5 text-white hover:cursor-pointer"
                >
                  <TrashIcon borderColor="#000" />
                </button>
              </div>
            </div>
          )
        })}
        <div
          className="flex size-[88px] items-center justify-center rounded-[10px] border border-solid border-[#E4E7EC] hover:cursor-pointer"
          onClick={onContainerClick}
        >
          <input
            ref={fileInputRef}
            onChange={onUpload}
            type="file"
            hidden
            accept="image/png, image/jpeg"
          />
          {!loading && <PlusOutline />}
          {loading && <Spinner />}
        </div>

        {/* Modal for Selected Image */}
        <Dialog open={!!selectedImage} onOpenChange={closeModal}>
          <DialogPortal>
            <DialogContent className="max-w-full bg-white">
              {selectedImage && (
                <div className="flex items-center justify-center">
                  <Image
                    src={selectedImage}
                    alt="Selected Image"
                    width={1500}
                    height={1500}
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
            </DialogContent>
          </DialogPortal>
        </Dialog>
      </div>
    </div>
  );
};

export default ImageUploadSection;
