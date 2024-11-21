import type { AxiosInstance } from 'axios';

interface IFileUploadResp {
  path: string;
  id: string;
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

  async upload(formData: FormData) {
    return this.axiosInstance.post<IFileUploadResp>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  async get(id: string) {
    return this.axiosInstance.get<IGetFileResp>(`/files/${id}`);
  }

  async remove(id: string) {
    return this.axiosInstance.delete(`/files/${id}`);
  }
}
