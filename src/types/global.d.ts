// Use type safe message keys with `next-intl`
type Messages = typeof import('../locales/en/common.json');

declare interface IntlMessages extends Messages { }

interface BaggageDetails {
    includedCheckedBags: {
        quantity: number;
        weight: string;
        weightUnit: "KG" | "LB";
    };
    cabinBag: {
        quantity: number;
        weight: string;
        weightUnit: "KG" | "LB";
    };
    carryOnIncluded: boolean;
}

interface Segment {
    segmentNumber: number;
    flightNumber: string;
    airline: string;
    luggageKG: number;
    from: {
        airport: string;
        city: string;
        date: string;
        hour: string;
    };
    to: {
        airport: string;
        city: string;
        date: string;
        hour: string;
    };
    durationMinutes: number;
    class: string;
}

interface TransitDetail {
    transitAirport: string;
    transitAirportName: string;
    layoverMinutes: number;
    layoverHours: number;
    layoverDisplay: string;
}

interface BaseFlightPayload {
    flightNumber: string;
    flightType: string;
    carryOnIncluded: boolean;
    baggageIncluded: boolean;
    nonExchangeable: boolean;
    nonRefundable: boolean;
    isManualEntry: boolean;
    class: string;
    luggage: number;
    pieces: number;
    carryOnPieces: number;
    baggageDetails: BaggageDetails;
    terminal: { code: string };
    flightStatus: "scheduled" | "departed" | "arrived" | "cancelled" | "delayed";
    gateNumber: string | null;
    segments: Segment[];
    transitDetails: TransitDetail[];
}

type FlightPayload = BaseFlightPayload;

type FilterState = {
    brightness: number;
    contrast: number;
    saturation: number;
    grayscale: number;
    sepia: number;
    blur: number;
};

type Preset = { name: string; filter: FilterState };

interface CropModalProps {
    file: any;
    onDone: (editedFile: File, originalFile: any) => void;
    onCancel: () => void;
}

interface ImageUploadSectionProps {
    images: any[];
    onUpload: (files: FileList) => void;
    onContainerClick: () => void;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    loading: boolean;
    onDelete: (image: any) => void;
    onReplace: (editedFile: File, originalFile: any) => void;
}