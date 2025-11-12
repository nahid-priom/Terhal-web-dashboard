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
  private uploadAbortController: AbortController | null = null;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }


  
  async upload(
  formData: FormData,
): Promise<IFileUploadResp | null> {
  try {
        // ✅ Create a new AbortController for each upload
    this.uploadAbortController = new AbortController();
    const resp = await this.axiosInstance.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 7000, // 7 seconds
      signal: this.uploadAbortController?.signal, // ✅ allow cancellation
    });

    console.log({ resp });

    // ✅ Normalize the response structure — handle both wrapped and direct forms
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
    // ✅ Gracefully handle cancellation (don’t treat it as an error)
    if (error.name === 'AbortError' || error.message === 'canceled') {
      console.log('Upload aborted by user.');
      return null;
    }

    // Only log real errors
    console.error('File.upload() failed:', error?.message || error);
    throw error;
    }finally{
          this.uploadAbortController = null;
    }
  }
 cancelUpload(): void {
   this.uploadAbortController?.abort();
    if (this.uploadAbortController) {
      console.log('Upload canceled manually.');
      this.uploadAbortController = null;
    } else {
      console.warn('No active upload to cancel.');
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
