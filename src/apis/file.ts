import { toast } from '@/components/hooks/common/use-toast';
import type { AxiosInstance } from 'axios';

interface IFileUploadResp {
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

export default class File {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }


  
  async upload(
  formData: FormData,options?:{signal:any}
): Promise<IFileUploadResp | null> {
  try {

    const resp = await this.axiosInstance.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000, // 30 seconds
      ...options, // to allow cancellation
    });

   

    //Normalize the response structure — handle both wrapped and direct forms
    const data =
      resp?.data?.files?.[0] ||
      resp?.data?.data?.files?.[0] ||
      resp?.data?.data ||
      resp?.data;

    if (resp.status !== 201) {
      // If your API returns a success message or URL instead of id/path
      if (!data || (!data.id && !data.path && !data.url)) {
        console.warn('Unexpected upload response:', data);
        return null;
      }
    }

    return data as IFileUploadResp;
  } catch (error: any) {
    //Gracefully handle cancellation (don’t treat it as an error)
    if (error.name === 'AbortError' || error.message === 'canceled') {
      console.log('Upload aborted by user.');
       toast({ variant: 'success', type: 'foreground', description: 'Upload cancelled' });
      console.log({error});
      return null;
    }
    throw error;
    }
  }

  async get(id: string): Promise<IGetFileResp | null> {
    try {
      const resp = await this.axiosInstance.get(`/files/${id}`);
      const data = (resp.data?.data || resp.data) as IGetFileResp;
      return data;
    } catch (error: any) {
      console.error(`File.get(${id}) failed:`, error);
      throw error;
    }
  }

  async remove(id: string): Promise<boolean> {
    try {
      await this.axiosInstance.delete(`/files/${id}`);
      return true;
    } catch (error: any) {
      console.error(`File.remove(${id}) failed:`, error);
      throw error;
    }
  }
}
