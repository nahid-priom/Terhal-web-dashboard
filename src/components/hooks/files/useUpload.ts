import { useState } from 'react';

import File from '@/apis/file';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';
import {useTranslations} from "next-intl";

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
  const a = useTranslations('Actions');

  const file = new File(axiosInstance);
  const [loading, setLoading] = useState(false);
  const uploadSingle = async (
    formData: FormData,
  ): Promise<IUploadResp | null> => {
    try {
      setLoading(true);
      const resp = await file.upload(formData);
      toast({
        variant: "success",
        description: a('file_uploaded'),
      });
      return resp.data;
    }
    catch (error: any) {
      console.error(error);
      toast({
        variant: "error",
        type: 'foreground',
        description: error.message,
      });
      return null;
    }
    finally {
      setLoading(false);
    }
  };

  const getFile = async (id: string): Promise<IGetFileResp | null> => {
    try {
      setLoading(true);
      const resp = await file.get(id);
      return resp.data;
    }
    catch (error: any) {
      console.error(error);
      toast({
        variant: "error",
        type: 'foreground',
        description: error.message,
      });
      return null;
    }
    finally {
      setLoading(false);
    }
  };

  return { loading, uploadSingle, getFile };
};
