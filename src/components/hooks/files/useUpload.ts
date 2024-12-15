import { useTranslations } from 'next-intl';
import { useState } from 'react';

import File from '@/apis/file';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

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
  const a = useTranslations('Actions');

  const file = new File(axiosInstance);
  const [loading, setLoading] = useState(false);

  const uploadSingle = async (
    formData: FormData,
  ): Promise<IUploadResp | null> => {
    try {
      setLoading(true);
      const resp = await file.upload(formData);

      // Extract the data
      const uploadedFile = extractData<IUploadResp>(resp);

      toast({
        variant: 'success',
        description: a('file_uploaded'),
      });

      return uploadedFile;
    }
    catch (error: any) {
      console.error(error);

      toast({
        variant: 'error',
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

      // Extract the data
      const fileData = extractData<IGetFileResp>(resp);

      return fileData;
    }
    catch (error: any) {
      console.error(error);

      toast({
        variant: 'error',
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
