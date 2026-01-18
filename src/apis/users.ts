import type { AxiosInstance } from 'axios';

import type { UserListDataSchema } from '@/components/hooks/employees/useEmployee';

export interface IGetMeResp {
  data: {
    id: string;
    agencyBalance: string;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    agencyName: string;
    role: string;
    status: 'active' | 'deactive';
    avatar: IAvatar;
    createdAt: string;
    isOnline: boolean;
    description?:string;
    preferredLang?: string;
    gender?:"male"|"female"|null;
    birthdate?: string;
  };
  message: string;
}

export interface IAvatar {
  filePath: string;
  id: string;
}
export interface ICreateUser {
  firstName?: string;
  lastName?: string;
  username: string;
  email: string;
  agencyName: string;
  role: string;
  password: string;
  status: 'active' | 'deactivated';
  avatar: string;
  isOnline: boolean;
}

export interface ICreateUserResp {
  data: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    agencyName: string;
    role: string;
    password: string;
    status: 'active' | 'deactivated';
    avatar: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
  };
  message: string;
}

export interface IGetUserListResp {
  data: UserListDataSchema[];
  meta: {
    page: number;
    take: number;
    itemCount: number;
    pageCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface INationality {
  id: string;
  code: string;
  name: string;
  nationality: string;
  isActive: boolean;
  __v: number;
  createdAt: string;
  updatedAt: string;
}
export enum ExtraUsers {
  MANAGER="manager",
  FINANCE="finance",
  EMERGENCY="emergency",
}

export interface IUserSchema {
  id: string;
  username: string;
  email: string;
  agencyName: string;
  agencyCode?: string;
  firstName?: string;
  ibanNumber?: string;
  lastName?: string;
  role: string;
  status: 'active' | 'deactivated';
  avatar: any;
  banner: any;
  preferredLang?: string;
  description: string;
  createdAt: string;
  whatsappPhone: string;
  phone: string;
  latestSubscriptionStatus: string;
  nationality?: INationality;
  gender?: "male" | "female" | null;
  birthdate?: string | null;
  isOnline?: boolean;
  licenseNumber: string;
  companyAddress: string;
  companyCity?: string;
  companyStreet?: string;
  extraEmails?: string[];
  companyZIP?: string;

  /* NEW */
  contacts?: {
    type: ExtraUsers.MANAGER|ExtraUsers.EMERGENCY|ExtraUsers.FINANCE;
    name: string;
    email: string;
    phone?: string;
  }[];

  socialMedia?: {
    instagram?: string;
    meta?: string;
    snapchat?: string;
    tiktok?: string;
  };
}

export interface IAgencySchema extends IUserSchema {
  offerCount: number;
}

export interface IGetUserById {
  data: IUserSchema;
  message: string;
}

export interface IGetAgencySchema {
  data: IAgencySchema[];
  meta: any;
}

interface IGetUserListProps {
  pagination?: {
    page: number;
    take: number;
    all?: boolean;
  };
  filters?: Array<{
    field: string;
    operation: string;
    value: any;
  }>;
  searchTerm?: string;
  sort?: {
    sortBy: string;
    order: 'ASC' | 'DESC';
  };
}

export default class Users {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async getMe() {
    return this.axiosInstance.get<IGetMeResp>('/users/me');
  }

  async createUser(payload: ICreateUser) {
    return this.axiosInstance.post<ICreateUserResp>('/users', payload);
  }

  async updateUser(id: string, payload: Partial<ICreateUser>) {
    return this.axiosInstance.put(`/users/${id}`, payload);
  }
  async updateAgencyStatus(id: string, payload: {isOnline:boolean}) {
    return this.axiosInstance.put(`/users/online-status`, payload);
  }

  async getUserById(id: string) {
    return this.axiosInstance.get<IGetUserById>(`/users/${id}`);
  }

  async getPublicUserById(id: string) {
    return this.axiosInstance.get<IGetUserById>(`/public/users/${id}`);
  }

  async getUserList(payload: IGetUserListProps) {
    return this.axiosInstance.post<IGetAgencySchema>('/users/list', payload);
  }

  async getAgencyChats(agencyId: string, payload: any) {
    return this.axiosInstance.post<any>(`/message/agency/${agencyId}`, payload);
  }

  async updateAgency(id: string, payload: Partial<ICreateUser>) {
    return this.axiosInstance.put(`/users/${id}`, payload);
  }

  async removeAgency(id: string) {
    return this.axiosInstance.delete(`/users/${id}`);
  }

  async getUserPermissions() {
    return this.axiosInstance.get<any>(`/users/agency/permissions`);
  }
}
