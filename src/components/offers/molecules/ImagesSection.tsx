import { useTranslations } from 'next-intl';
import ImageUploadSection from '@/components/common/imageUploadSection';

interface ImagesSectionProps {
    images: string[];
    loading: boolean;
    onUpload: (files: FileList | null) => void;
    onContainerClick: () => void;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    onDelete: (image: string) => void;
}

export const ImagesSection = ({
    images,
    loading,
    onUpload,
    onContainerClick,
    fileInputRef,
    onDelete,
}: ImagesSectionProps) => {
    const t = useTranslations('translations');
    const handleReplace = async (editedFile: File, originalFile: any) => {
        onDelete(originalFile);
        const dt = new DataTransfer();
        dt.items.add(editedFile);
        await onUpload(dt.files);
    };
    return (
        <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.images')}
            </div>
            <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                Formats: PNG, JPG, JPEG • Max size: 2MB
            </div>
            <ImageUploadSection
                onReplace={handleReplace}
                images={images}
                loading={loading}
                onUpload={onUpload}
                onContainerClick={onContainerClick}
                fileInputRef={fileInputRef}
                onDelete={onDelete}
            />
        </div>
    );
}; 