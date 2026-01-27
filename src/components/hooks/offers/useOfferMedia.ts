import { useCallback, useState } from 'react';

interface UseOfferMediaProps {
  uploadSingle: (formData: FormData) => Promise<{ id: string; filePath: string }>;
  deleteFile: (id: string) => Promise<void>;
  toast: (options: { variant: string; description: string }) => void;
}

export function useOfferMedia({ uploadSingle, deleteFile, toast }: UseOfferMediaProps) {
  const [uploadedMedia, setUploadedMedia] = useState<any[]>([]);
  const [avatars, setAvatars] = useState<string[]>([]);

  const uploadFiles = useCallback(async (files: FileList | null) => {
    if (!files?.length) return;

    for (const file of Array.from(files)) {
      try {
        const formData = new FormData();
        formData.append('file', file);

        const res = await uploadSingle(formData);
        if (res?.id) {
          setUploadedMedia(prev => [...prev, {
            id: res.id,
            filePath: res.filePath,
            type: file.type.startsWith('video') ? 'video' : 'image'
          }]);
          setAvatars(prev => [...prev, res.id]);
        }
      } catch {
        toast({ variant: 'error', description: 'Upload failed' });
      }
    }
  }, []);

  const deleteMedia = useCallback(async (media: any) => {
    if (!media?.id) return;
    await deleteFile(media.id);
    setUploadedMedia(prev => prev.filter(m => m.id !== media.id));
    setAvatars(prev => prev.filter(id => id !== media.id));
  }, []);

  return {
    uploadedMedia,
    avatars,
    uploadFiles,
    deleteMedia,
  };
}
