import { useTranslations } from 'next-intl';
import { useState } from 'react';
import File from '@/apis/file';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';
import { useToast } from '../common/use-toast';

interface IUploadResp {
  id: string;
  path: string;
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

export const useFileUpload = () => {
  const { toast } = useToast();
  const a = useTranslations('translations');
  const file = new File(axiosInstance);
  const [loading, setLoading] = useState(false);

  const uploadSingle = async (formData: FormData,options?:{signal:any}): Promise<any | null> => {
    try {
      setLoading(true);
      const resp = await file.upload(formData,options);
      if(resp?.id){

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
 // --- Agency banner upload ---
  const uploadAgencyBanner = async (formData: FormData, options?: { signal: any }): Promise<IUploadResp | null> => {
    try {
      setLoading(true);
      const resp = await file.uploadAgencyBanner(formData, options);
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
      const resp = await file.uploadAgencyAvatar(formData, options);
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
      const resp = await file.get(id);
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
      const resp = await file.remove(id);
      return resp;
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'error', type: 'foreground', description: error.message });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { loading, uploadSingle, getFile , deleteFile, uploadAgencyBanner, uploadAgencyAvatar};
};
