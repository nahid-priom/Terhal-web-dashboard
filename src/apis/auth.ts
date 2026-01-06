import type { AxiosInstance } from 'axios';

export interface ILogin {
  identifier: string;
  password: string;
}

export interface ISendOtp {
  phone: string;
}

export interface ILoginOtp {
  phone: string;
  otp: string;
}

interface ILoginResp {
  accessToken: string;
  refreshToken: string;
  role: string;
}

interface IRegisterProp {
  username: string;
  email: string;
  password: string;
}

export default class Auth {
  private axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;
  }

  async login(payload: ILogin) {
    return this.axiosInstance.post<ILoginResp>('/auth/login', payload);
  }

  async sendOtp(payload: ISendOtp) {
    return this.axiosInstance.post<ILoginResp>('/auth/send-otp', payload);
  }

  async loginOtp(payload: ILoginOtp) {
    return this.axiosInstance.post<ILoginResp>('/auth/login-otp', payload);
  }

  async revalidateToken(refreshToken: string) {
    return this.axiosInstance.post<Omit<ILoginResp, 'role'>>('/auth/refresh', {
      refreshToken,
    });
  }

  async register(registerPayload: IRegisterProp) {
    return this.axiosInstance.post('/auth/register', registerPayload);
  }
}
