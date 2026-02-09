import useAuthStore from '@/store/authStore';
import { AppConfig } from './AppConfig';
import { dateFormatter } from './date';
import * as Sentry from "@sentry/nextjs";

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

/**
 * Derive a single destination primary string from the drawer "To" label
 * (e.g. "Bahrain Bahrain" -> "Bahrain", "Makkah Saudi Arabia" -> "Makkah Saudi Arabia").
 * Used for hotel-search searchQuery payload.
 */
export function getDestinationPrimary(toLabel: string): string {
  if (!toLabel || typeof toLabel !== 'string') return '';
  const trimmed = toLabel.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  const tokens = trimmed.split(' ');
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const t of tokens) {
    const lower = t.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      unique.push(t);
    }
  }
  return unique.join(' ').trim();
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
// arabic regex
export const arabicRegex = new RegExp(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s]/g)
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

export const isEqual = (a: any, b: any) =>{
  console.log({a,b})

  return JSON.stringify(a) === JSON.stringify(b);
}
export const normalizeOfferForCompare = (data: any) => ({
  name: data.name,
  nameAr: data.nameAr,
  offerType: data.offerType,
  status: data.status,
  quantity: Number(data.quantity),
  roundTrip: Boolean(data.roundTrip),

  from: data.from,
  to: data.to,

  startDate: dateFormatter(
    data.startDate instanceof Date ? data.startDate : new Date(data.startDate)
  ),
  endDate: data.endDate
    ? dateFormatter(
        data.endDate instanceof Date ? data.endDate : new Date(data.endDate)
      )
    : null,

  expiredDate: dateFormatter(
    data.expiredDate instanceof Date
      ? data.expiredDate
      : new Date(data.expiredDate)
  ),

  category: [...(data.category || [])].sort(),

  price: {
    adult: Number(data.price?.adult || 0),
    children: Number(data.price?.children || 0),
    infant: Number(data.price?.infant || 0),
  },

  servicesIncluded: {
    flights: [...(data.servicesIncluded?.flights || [])]
      .map((f: any) => (typeof f === 'object' ? f.id : f))
      .sort(),

    hotel: {
      room: data.servicesIncluded?.hotel?.room || [],
    },
  },
});
export const normalizeRequestOfferForCompare = (data: any) => ({
  name: data.name,
  description: data.description ?? null,
  expireDuration: data.expireDuration ?? null,
  totalPrice: data.totalPrice ?? null,

  status: data.status,
  offerType: data.offerType,

  from: data.from,
  to: data.to,

  startDate: data.startDate
    ? dateFormatter(
        data.startDate instanceof Date ? data.startDate : new Date(data.startDate)
      )
    : null,

  endDate: data.endDate
    ? dateFormatter(
        data.endDate instanceof Date ? data.endDate : new Date(data.endDate)
      )
    : null,

  price: {
    adult: Number(data.price?.adult || 0),
    children: Number(data.price?.children || 0),
    infant: Number(data.price?.infant || 0),
  },

  servicesIncluded: {
    flights: (data.servicesIncluded?.flights || [])
      .map((f: any) => (typeof f === 'object' ? f.id : f))
      .filter(Boolean)
      .sort(),

    hotel: {
      room:
        data.servicesIncluded?.hotel?.rooms ||
        data.servicesIncluded?.hotel?.room ||
        [],
    },
  },
});


export function setSentryUser(user: {
  id: string;
  email?: string;
  role?: string;
}) {
  Sentry.setUser({
    id: user.id,
    email: user.email,
  });

  Sentry.setContext("user_data", {
    role: user.role,
  });
}
export const getUserRole = () =>{
  const role = localStorage.getItem('role');
  return role;
}

export function extractNumber(value: string) {
  const match = value.match(/\d+/);
  return match ? Number(match[0]) : "";
}
