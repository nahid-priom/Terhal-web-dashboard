import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import FileUploadApi from '@/apis/file';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';
import { useToast } from '../common/use-toast';

/** Browser File from input, to avoid clash with FileUploadApi */
type BrowserFile = globalThis.File;

interface IUploadResp {
  id: string;
  path: string;
}

/** Normalized upload result (SSOT shape for Create/Edit) */
export interface INormalizedUploadResult {
  id: string;
  filePath: string;
}

interface IGetFileResp {
  id: string;
  originalName: string;
  filePath: string;
  mimeType: string;
  size: number;
  createdAt: string;
  updatedAt: string;
}

function getFileKey(file: BrowserFile): string {
  return `${file.name}-${file.size}-${file.lastModified}-${file.type}`;
}

function normalizeUploadResponse(resp: any): INormalizedUploadResult | null {
  if (!resp?.id) return null;
  const filePath = resp.filePath ?? resp.path ?? '';
  return { id: resp.id, filePath };
}

export const useFileUpload = () => {
  const { toast } = useToast();
  const a = useTranslations('translations');
  const fileApi = new FileUploadApi(axiosInstance);
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef<Set<string>>(new Set());

  const uploadSingle = async (formData: FormData, options?: { signal?: AbortSignal }): Promise<INormalizedUploadResult | null> => {
    const raw = formData.get('file');
    const file = raw instanceof globalThis.File ? (raw as BrowserFile) : null;
    const key = file ? getFileKey(file) : null;
    if (key != null) {
      if (inFlightRef.current.has(key)) return null;
      inFlightRef.current.add(key);
    }
    try {
      setLoading(true);
      const resp = await fileApi.upload(formData, options as any);
      const result = normalizeUploadResponse(resp);
      if (result?.id) {
        toast({ variant: 'success', description: a('common.message.file_uploaded') });
      }
      return result;
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'error', type: 'foreground', description: error.message });
      return null;
    } finally {
      setLoading(false);
      if (key != null) inFlightRef.current.delete(key);
    }
  };

  /** Upload multiple files with in-flight dedupe; one POST per file; preserves order. */
  const uploadMany = async (
    files: BrowserFile[],
    options?: { signal?: AbortSignal }
  ): Promise<Array<INormalizedUploadResult & { sourceFile: BrowserFile }>> => {
    const results: Array<INormalizedUploadResult & { sourceFile: BrowserFile }> = [];
    setLoading(true);
    try {
      for (const sourceFile of files) {
        const key = getFileKey(sourceFile);
        if (inFlightRef.current.has(key)) continue;
        inFlightRef.current.add(key);
        try {
          const formData = new FormData();
          formData.append('file', sourceFile as Blob);
          const resp = await fileApi.upload(formData, options as any);
          const normalized = normalizeUploadResponse(resp);
          if (normalized) results.push({ ...normalized, sourceFile });
        } catch (error: any) {
          toast({ variant: 'error', type: 'foreground', description: error?.message ?? 'Upload failed' });
        } finally {
          inFlightRef.current.delete(key);
        }
      }
      if (results.length > 0) {
        toast({ variant: 'success', description: a('common.message.file_uploaded') });
      }
      return results;
    } finally {
      setLoading(false);
    }
  };
 // --- Agency banner upload ---
  const uploadAgencyBanner = async (formData: FormData, options?: { signal: any }): Promise<IUploadResp | null> => {
    try {
      setLoading(true);
      const resp = await fileApi.uploadAgencyBanner(formData, options);
      if (resp?.id) {
        toast({ variant: 'success', description: a('common.message.file_uploaded') });
      }
      return resp;
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'error', type: 'foreground', description: error.message });
      return null;
    } finally {
      setLoading(false);
    }
  };
  // --- Agency avatar upload ---
  const uploadAgencyAvatar = async (formData: FormData, options?: { signal: any }): Promise<IUploadResp | null> => {
    try {
      setLoading(true);
      const resp = await fileApi.uploadAgencyAvatar(formData, options);
      if (resp?.id) {
        toast({ variant: 'success', description: a('common.message.file_uploaded') });
      }
      return resp;
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'error', type: 'foreground', description: error.message });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getFile = async (id: string): Promise<IGetFileResp | null> => {
    try {
      setLoading(true);
      const resp = await fileApi.get(id);
      const fileData = extractData<IGetFileResp>(resp);
      return fileData;
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'error', type: 'foreground', description: error.message });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteFile = async (id: string): Promise<boolean | null> => {
    try {
      setLoading(true);
      const resp = await fileApi.remove(id);
      return resp;
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'error', type: 'foreground', description: error.message });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, uploadSingle, uploadMany, getFile, deleteFile, uploadAgencyBanner, uploadAgencyAvatar };
};
