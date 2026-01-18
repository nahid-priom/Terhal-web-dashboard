import axiosInstance from '@/libs/axiosInstance';

export type TermSection = {
  heading: string;
  content?: string;
  boldWords?: string[];
  list?: string[];
  subsections?: {
    heading: string;
    content: string;
    list?: string[];
  }[];
};
export type AppContentType =
  | 'terms_and_conditions'
  | 'privacy_policy';

export interface AppContentResponse {
  id: string;
  type: AppContentType;
  contentEn: {
    title: string;
    sections: any[];
  };
  contentAr?: {
    title: string;
    sections: any[];
  };
  createdAt: string;
  updatedAt: string;
}

export const getAllAppContent = async ():Promise<AppContentResponse[]> => {
  const res = await axiosInstance.get(
    '/admin/app-content'
  );
  return res.data.data;
};
export interface UpdateTermsPayload {
  type: 'terms_and_conditions';
  contentEn: {
    title: string;
    sections: TermSection[];
  };
}

export const updateTermsAndConditions = async (payload: UpdateTermsPayload) => {
  const { data } = await axiosInstance.put('/admin/app-content', payload);
  return data;
};
