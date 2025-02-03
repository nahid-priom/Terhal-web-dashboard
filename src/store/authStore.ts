import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  phoneNumber: string;
  userId: any;
  setPhoneNumber: (phoneNumber: string) => void;
  setUserId: (userId: any) => void;

}

const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      phoneNumber: '',
      userId: null,

      setPhoneNumber: phoneNumber => set({ phoneNumber }),
      setUserId: (userId: any) => set({ userId }),

    }),
    {
      name: 'auth-store', // Key in localStorage
    },
  ),
);

export default useAuthStore;
