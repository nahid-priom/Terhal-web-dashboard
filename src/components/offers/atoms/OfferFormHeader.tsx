import { useTranslations } from 'next-intl';
import { Button } from '@/components/common/button';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface OfferFormHeaderProps {
    locale: string;
    offerId: string;
    onSave: () => void;
}

export const OfferFormHeader = ({ locale, offerId, onSave }: OfferFormHeaderProps) => {
    const t = useTranslations('translations');
    const router = useRouter();

    return (
        <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('pages.offer.edit_offer')}</div>
            <div className="flex gap-3">
                <Button variant="outline" type="button" onClick={() => router.push(`/${locale}/panel/offers/${offerId}`)}>
                    {t('common.buttons.cancel')}
                </Button>
                <Button type="submit" onClick={onSave}>
                    <Check />
                    {t('common.buttons.save')}
                </Button>
            </div>
        </div>
    );
}; 