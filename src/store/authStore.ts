import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  phoneNumber: string;
  setPhoneNumber: (phoneNumber: string) => void;
}

const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      phoneNumber: '',
      setPhoneNumber: phoneNumber => set({ phoneNumber }),
    }),
    {
      name: 'auth-store', // Key in localStorage
    },
  ),
);

export default useAuthStore;
