import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  phoneNumber: string;
  userId: any;
  agencyBalance: any;
  setPhoneNumber: (phoneNumber: string) => void;
  setUserId: (userId: any) => void;
  setAgencyBalance: (value: string) => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      phoneNumber: '',
      agencyBalance: '',
      userId: null,

      setPhoneNumber: phoneNumber => set({ phoneNumber }),
      setUserId: (userId: any) => set({ userId }),
      setAgencyBalance: (agencyBalance: any) => set({ agencyBalance }),

    }),
    {
      name: 'auth-store', // Key in localStorage
    },
  ),
);

export default useAuthStore;
