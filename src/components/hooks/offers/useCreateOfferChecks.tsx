import { useMemo } from "react";
import { useWatch } from "react-hook-form";

type Args = {
    form: any;
    role: string | null;
    selectedHotel: any;
    selectedDepartureFlight: any;
    selectedReturnFlight: any;
    selectedCategories: any[];
};

export function useCreateOfferSubmitDisabled({
    form,
    role,
    selectedHotel,
    selectedDepartureFlight,
    selectedReturnFlight,
    selectedCategories,
}: Args) {
    const offerType = useWatch({ control: form.control, name: "offerType" });
    const fromCodeVal = useWatch({ control: form.control, name: "fromCode" });
    const toCodeVal = useWatch({ control: form.control, name: "toCode" });
    const startDateVal = useWatch({ control: form.control, name: "startDate" });
    const endDateVal = useWatch({ control: form.control, name: "endDate" });
    const expiredDateVal = useWatch({ control: form.control, name: "expiredDate" });
    const quantityVal = useWatch({ control: form.control, name: "quantity" });
    const nameVal = useWatch({ control: form.control, name: "name" });
    const nameArVal = useWatch({ control: form.control, name: "nameAr" });
    const noteVal = useWatch({ control: form.control, name: "note" });
    const notesArVal = useWatch({ control: form.control, name: "notesAr" });
    const roundTripVal = useWatch({ control: form.control, name: "roundTrip" });
    const personsCountVal = useWatch({ control: form.control, name: "personsCount" });
    const agencyVal = useWatch({ control: form.control, name: "agency" });
    const priceAdultVal = useWatch({ control: form.control, name: "price.adult" });
    const priceChildrenVal = useWatch({ control: form.control, name: "price.children" });
    const priceInfantVal = useWatch({ control: form.control, name: "price.infant" });

    const isDisabled = useMemo(() => {
        const isEmpty = (v: any) =>
            v == null || (typeof v === "string" ? v.trim() === "" : false);

        if (!offerType) return true;

        const baseRequired =
            !isEmpty(nameVal) &&
            !isEmpty(nameArVal) &&
            !isEmpty(noteVal) &&
            !isEmpty(notesArVal) &&
            !isEmpty(startDateVal) &&
            !isEmpty(expiredDateVal) &&
            !isEmpty(quantityVal) &&
            !isEmpty(priceAdultVal) &&
            !isEmpty(priceChildrenVal) &&
            !isEmpty(priceInfantVal) &&
            (Array.isArray(selectedCategories)
                ? selectedCategories.length > 0
                : !!selectedCategories);

        if (!baseRequired) return true;

        // admin must select agency
        if (role === "admin" && isEmpty(agencyVal)) return true;

        // hotel/fullPackage require personsCount
        if ((offerType === "hotelOnly" || offerType === "fullPackage") && isEmpty(personsCountVal))
            return true;

        // destinations required based on offer type
        if (offerType !== "hotelOnly" && isEmpty(fromCodeVal)) return true;
        if (isEmpty(toCodeVal)) return true;

        // endDate required except (flightOnly && roundTrip === false)
        const endDateRequired = !(offerType === "flightOnly" && roundTripVal === false);
        if (endDateRequired && isEmpty(endDateVal)) return true;

        // required selections by offer type (based on your current UI state)
        if (offerType === "hotelOnly") {
            if (!selectedHotel) return true;
        }

        if (offerType === "flightOnly") {
            if (!selectedDepartureFlight) return true;
            if (roundTripVal !== false && !selectedReturnFlight) return true;
        }

        if (offerType === "fullPackage") {
            if (!selectedHotel) return true;
            if (!selectedDepartureFlight) return true;
            if (roundTripVal !== false && !selectedReturnFlight) return true;
        }

        return false;
    }, [
        offerType,
        nameVal,
        nameArVal,
        noteVal,
        notesArVal,
        startDateVal,
        endDateVal,
        expiredDateVal,
        quantityVal,
        priceAdultVal,
        priceChildrenVal,
        priceInfantVal,
        selectedCategories,
        role,
        agencyVal,
        personsCountVal,
        fromCodeVal,
        toCodeVal,
        roundTripVal,
        selectedHotel,
        selectedDepartureFlight,
        selectedReturnFlight,
    ]);

    return { isSubmitDisabledByMissingFields: isDisabled };
}
