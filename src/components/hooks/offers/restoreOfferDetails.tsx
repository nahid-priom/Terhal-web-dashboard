import { useEffect, useMemo, useRef } from "react";

type UseRestoreOfferWhenInputsMatchArgs = {
    offer: any; // your offer type
    form: any;  // react-hook-form instance
    categoriesList?: any[]; // optional, if form.category contains objects sometimes
    enabled?: boolean;

    // what to do when it matches
    onMatch: () => void;

    // optional: prevent firing on first mount
    skipInitial?: boolean;
};

function normalizeCategoryId(cat: any, categoriesList?: any[]) {
    if (!cat) return "";
    // if object
    if (typeof cat === "object") return String(cat.id ?? "");
    // if id
    return String(cat);
}

function sameSet(a: string[], b: string[]) {
    const aa = [...a].filter(Boolean).sort();
    const bb = [...b].filter(Boolean).sort();
    if (aa.length !== bb.length) return false;
    for (let i = 0; i < aa.length; i++) {
        if (aa[i] !== bb[i]) return false;
    }
    return true;
}

export function useRestoreOfferWhenInputsMatch({
    offer,
    form,
    categoriesList,
    enabled = true,
    onMatch,
    skipInitial = true,
}: UseRestoreOfferWhenInputsMatchArgs) {
    const didInitRef = useRef(false);
    const firedForKeyRef = useRef<string>("");

    const to = form.watch("to") ?? "";
    const toCode = form.watch("toCode") ?? "";
    const category = form.watch("category") ?? [];

    const offerTo = offer?.to?.id ?? "";
    const offerToCode = offer?.to?.code ?? "";

    const offerCategoryIds: string[] = useMemo(() => {
        const arr = Array.isArray(offer?.category) ? offer.category : [];
        return arr.map((c: any) => String(c?.id ?? "")).filter(Boolean);
    }, [offer]);

    const currentCategoryIds: string[] = useMemo(() => {
        const arr = Array.isArray(category) ? category : [];
        return arr
            .map((c: any) => normalizeCategoryId(c, categoriesList))
            .filter(Boolean);
    }, [category, categoriesList]);

    const destinationMatchesOffer =
        String(to) === String(offerTo) && String(toCode) === String(offerToCode);

    const categoriesMatchOffer = sameSet(currentCategoryIds, offerCategoryIds);

    const matches = enabled && !!offer && destinationMatchesOffer && categoriesMatchOffer;

    // a stable signature so we only fire once per matching state
    const matchKey = `${offer?.id ?? ""}|${offerTo}|${offerToCode}|${offerCategoryIds.join(",")}`;

    useEffect(() => {
        if (!enabled) return;
        if (!offer) return;

        if (skipInitial && !didInitRef.current) {
            didInitRef.current = true;
            return;
        }

        if (!matches) {
            firedForKeyRef.current = "";
            return;
        }

        // don’t spam if it keeps matching on re-renders
        if (firedForKeyRef.current === matchKey) return;
        firedForKeyRef.current = matchKey;

        onMatch();
    }, [enabled, offer, matches, matchKey, onMatch, skipInitial]);

    return { matches, destinationMatchesOffer, categoriesMatchOffer };
}
