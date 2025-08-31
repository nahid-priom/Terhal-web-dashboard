'use client';

import Link from 'next/link';
import { Building2, Mountain, Sparkles, Sun } from 'lucide-react';
import * as React from 'react';

import type { IOfferDetail } from '@/apis/offers';

interface OfferCardLandingProps {
    offer: IOfferDetail;
    locale: string;
    href?: string;
    style?: React.CSSProperties;
}

function getBadgeMeta(offer: IOfferDetail, locale: string) {
    const primaryCategory = offer?.categories?.[0];
    const label = primaryCategory
        ? locale === 'ar'
            ? primaryCategory.nameAr
            : primaryCategory.nameEn
        : 'Offer';

    const normalized = (label || '').toLowerCase();
    if (/(beach|sea|island|شاط|بحر)/i.test(normalized)) return { Icon: Sun };
    if (/(city|urban|مدينة)/i.test(normalized)) return { Icon: Building2 };
    if (/(mount|advent|جب|جبل|مغام)/i.test(normalized)) return { Icon: Mountain };
    return { Icon: Sparkles };
}

function getInclusions(offer: IOfferDetail): string {
    const parts: string[] = [];
    const hasFlights = Array.isArray(offer?.servicesIncluded?.flights) && offer.servicesIncluded.flights.length > 0;
    const hasHotel = Boolean(offer?.servicesIncluded?.hotel?.data?.name);
    if (hasFlights) parts.push('Flights');
    if (hasHotel) parts.push('Hotel');
    if (parts.length === 0) return offer?.agency?.agencyName || '';
    return parts.join(' + ');
}

export default function OfferCardLanding({ offer, locale, href, style }: OfferCardLandingProps) {
    const imageUrl = offer?.images?.[0] as string | { filePath: string } | undefined;
    const filePath = typeof imageUrl === 'string' ? imageUrl : imageUrl?.filePath || '';
    const priceText = `${offer?.price?.adult ?? ''} KD`;
    const title = offer?.name || '';
    const subtitle = getInclusions(offer);
    const categories = Array.isArray(offer?.categories) ? offer.categories : [];
    const localizedCategories = categories.map((category) => ({
        id: category.id,
        name: locale === 'ar' ? category.nameAr : category.nameEn,
        icon: category.icon,
    }));
    const fallbackLabel = offer?.categories?.[0]
        ? locale === 'ar'
            ? offer.categories[0].nameAr
            : offer.categories[0].nameEn
        : 'Offer';
    const { Icon } = getBadgeMeta(offer, locale);
    const DEFAULT_IMAGE = '/images/no-image-placeholder.jpg';
    const linkHref = href || `/${locale}/offers/${offer.id}`;

    return (
        <Link
            href={linkHref}
            className="group block rounded-xl overflow-hidden bg-white ring-1 ring-slate-900/10 hover:ring-slate-300 shadow-sm transition-all"
            style={style}
        >
            <div className="relative aspect-[16/10] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={filePath || DEFAULT_IMAGE}
                    alt={title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                {localizedCategories.length > 0 ? (
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        {localizedCategories.map((cat) => (
                            <div
                                key={cat.id}
                                className="inline-flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-slate-900 ring-1 ring-slate-900/10"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={cat.icon || DEFAULT_IMAGE} alt={cat.name} className="w-3.5 h-3.5" />
                                {cat.name}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-xs font-medium text-slate-900 ring-1 ring-slate-900/10">
                        <Icon className="w-3.5 h-3.5" strokeWidth={1.5} style={{ color: '#5E9EA6' }} />
                        {fallbackLabel}
                    </div>
                )}
            </div>
            <div className="p-4">
                <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-slate-900">{title}</div>
                    <div className="text-sm font-medium text-slate-900">{priceText}</div>
                </div>
                {subtitle && <div className="mt-1 text-xs text-slate-600">{subtitle}</div>}
            </div>
        </Link>
    );
}


