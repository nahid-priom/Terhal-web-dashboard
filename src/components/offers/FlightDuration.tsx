import { minsToHoursMinutes } from '@/utils/Helpers'
import { useTranslations } from 'next-intl';
import React from 'react'

function FlightDuration({ mins }: { mins: number }) {
    const t = useTranslations("translations");
    return (
        <div className="text-sm font-normal text-[#888888] flex justify-start items-center my-2">
            <span className="text-primary-400 font-medium text-base">  {t("components.table.fields.flight_duration")}{" : "}</span>
            <span>{" "}{minsToHoursMinutes(mins)} Hrs</span>
        </div>
    )
}

export default FlightDuration