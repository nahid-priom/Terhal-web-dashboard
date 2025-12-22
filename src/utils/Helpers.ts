import useAuthStore from '@/store/authStore';
import { AppConfig } from './AppConfig';

export const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }

  if (
    process.env.VERCEL_ENV === 'production'
    && process.env.VERCEL_PROJECT_PRODUCTION_URL
  ) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return 'http://localhost:3000';
};

export const getI18nPath = (url: string, locale: string) => {
  if (locale === AppConfig.defaultLocale) {
    return url;
  }

  return `/${locale}${url}`;
};


export const logOut = (router:any,locale:string,queryClient:any) => {
  sessionStorage.clear()
  localStorage.clear()
  useAuthStore.getState().setUserId(null);
  useAuthStore.getState().setPhoneNumber("");
  useAuthStore.getState().setUserId(null);
  useAuthStore.getState().setPhoneNumber("");
  queryClient.clear();
  router.push(`/${locale}/sign-in`);
}

export const capitalizeWord=(word:string)=>{

  return word.toLowerCase().slice(0,1).toUpperCase() + word.slice(1).toLowerCase()


}

export const clearOfferData =()=>{
    sessionStorage.removeItem('createOfferExtras')
      sessionStorage.removeItem('createOfferForm')
      sessionStorage.removeItem('uploadedMedia')
      sessionStorage.removeItem('cityLabels')
      sessionStorage.removeItem('from_city')
      sessionStorage.removeItem('to_city')
      sessionStorage.removeItem('from_code')
      sessionStorage.removeItem('to_code')

}
export function toLocalDatetime(value?: string | Date | null) {
  if (!value) return "";
  const d = new Date(value);
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export function shortenId(id: string, startingIndex: number = 19) {
  return id.slice(startingIndex).toUpperCase()
}

export function minsToHoursMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // pad with leading zero if needed
  const paddedHours = String(hours).padStart(2, "0");
  const paddedMinutes = String(minutes).padStart(2, "0");

  return `${paddedHours}:${paddedMinutes}`;
}
export function formatDateRange(start: string | Date, end: string | Date) {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const startFormatted = startDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });

  const endFormatted = endDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  });

  return `${startFormatted} - ${endFormatted}`;
}

export  function toLatinDigits(value: string) {
          return value.replace(/[٠-٩]/g, d =>
          String.fromCharCode(d.charCodeAt(0) - 0x0660 + 0x30)
          );
        }