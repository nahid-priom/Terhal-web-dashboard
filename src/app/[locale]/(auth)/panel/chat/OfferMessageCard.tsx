import { useOffer } from "@/components/hooks/offers";
import { formatDateRange, toLocalDatetime } from "@/utils/Helpers";
import Image from "next/image";
import { useRouter } from "next/navigation";
import MessageCardSkeleton from "./MessageCardSkeleton";
import { useTranslations } from "next-intl";

export function OfferMessageCard({
    offerId,
    locale,
}: {
    offerId: string;
    locale: string;
}) {
    const router = useRouter();
    const { data: offer, isLoading } = useOffer(offerId);
    const t = useTranslations('translations')
    if (isLoading) {
        return (
            <MessageCardSkeleton />
        );
    }

    if (!offer) return null;

    return (
        <div className="my-2  max-w-sm rounded-xl border bg-white p-4 shadow-sm w-[300px]">
            <div className="mt-2 flex w-full justify-between items-center text-md mb-2">
                <h3 className="text-sm font-semibold text-primary-400 capitalize">
                    {offer.request ? t("components.table.fields.response") : t("components.table.fields.offer")}
                </h3>
            </div>

            <Image
                src={(offer.images?.[0] as any)?.filePath || "/images/no-image-placeholder.jpg"}
                alt={offer.name ?? 'offer'}
                width={400}
                height={200}
                className="mb-3 rounded-lg object-cover h-[140px] "
            />


            <div className="mt-2 flex w-full justify-between items-center text-sm  space-y-1">
                <h3 className="text-sm font-semibold text-gray-900 capitalize">
                    {offer.name}
                </h3>
                <div className="p-1 rounded-md text-primary-400 border border-primary-300 bg-primary-300/30"> {offer.price?.adult} KWD</div>
            </div>

            <h3 className="text-sm text-gray-900">
                {offer.agency.agencyName}
            </h3>
            <h3 className="text-sm font-extralight text-gray-900">
                {formatDateRange(offer.startDate, offer.endDate)}
            </h3>


            <button
                onClick={() =>
                    router.push(!offer?.request ? `/${locale}/panel/offers/${offerId}` : `/${locale}/panel/requests/${offer.request}#${offer.id}`)
                }
                className="mt-3 w-full rounded-md bg-[#5E9EA6] px-3 py-2 text-sm text-white hover:bg-[#4b8a92]"
            >
                {!offer.request ? t("components.table.fields.offer_detail") : 'View response'}
            </button>
        </div>
    );
}
