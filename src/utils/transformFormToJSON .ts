import moment from "moment";

const mergeDateAndTime = (date: Date | string, time: string): string => {
    const base = moment(date).format("YYYY-MM-DD");
    const timeStr = time || "00:00";
    return `${base}T${timeStr}:00.000Z`;
};

const formatHour = (isoString: string): string => {
    if (!isoString) return '';
    const timePart = isoString.split('T')[1];
    if (!timePart) return '';
    const [hStr = '0', mStr = '00', sStr = '00'] = timePart.replace('Z', '').split(':');
    const h = parseInt(hStr, 10);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const sec = sStr.split('.')[0] ?? '00';
    return `${String(h12).padStart(2, '0')}:${mStr}:${sec} ${period}`;
};

const calcDuration = (start: string, end: string): number => {
    if (!start || !end) return 0;
    return Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000);
};

const formatLayoverDisplay = (minutes: number): string => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
};

const transformFormToJSON = (values: any, flightType: string): FlightPayload => {
    const isTransit = values.isTransit && values.layovers?.length > 0;
    // Merge date + time for root flight
    const startDateTime = mergeDateAndTime(values.startDate, values.startTime);
    const endDateTime = mergeDateAndTime(values.endDate, values.endTime);

    const basePayload = {
        flightNumber: values.flightNumber,
        flightType,
        carryOnIncluded: true,
        baggageIncluded: false,
        nonExchangeable: false,
        nonRefundable: false,
        isManualEntry: true,
        class: values.class?.toUpperCase() || "ECONOMY",
        luggage: Number(values.luggage_count),
        pieces: Number(values.pieces),
        carryOnPieces: Number(values.carry_on),
        baggageDetails: {
            includedCheckedBags: {
                quantity: Number(values.pieces),
                weight: String(values.luggage_count),
                weightUnit: "KG" as const,
            },
            cabinBag: {
                quantity: Number(values.carry_on),
                weight: "7",
                weightUnit: "KG" as const,
            },
            carryOnIncluded: true,
        },
        terminal: { code: values.airportObject?.iataCode || values.airportId },
        flightStatus: "scheduled" as const,
        gateNumber: values.gateNumber || null,
    };

    const makeSegment = (
        segmentNumber: number,
        flightNumber: string,
        airlineObj: any,
        fromObj: any,
        fromISO: string,
        toObj: any,
        toISO: string,
        terminal?: string,
    ) => ({
        segmentNumber,
        flightNumber,
        airline: airlineObj || null,
        luggageKG: Number(values.luggage_count),
        luggage: Number(values.luggage_count),
        terminal: terminal || '',
        from: {
            airport: fromObj || null,
            city: fromObj || null,
            date: fromISO,
            hour: formatHour(fromISO),
        },
        to: {
            airport: toObj || null,
            city: toObj || null,
            date: toISO,
            hour: formatHour(toISO),
        },
        durationMinutes: calcDuration(fromISO, toISO),
        class: values.class?.toUpperCase() || "ECONOMY",
    });

    // ✅ Transit
    if (isTransit) {
        const segments: any[] = [];
        const transitDetails: any[] = [];

        values.layovers.forEach((layover: any, i: number) => {
            const isLast = i === values.layovers.length - 1;

            const segFromISO = i === 0
                ? startDateTime
                : mergeDateAndTime(values.layovers[i - 1].endDate, values.layovers[i - 1].endTime);

            const segToISO = mergeDateAndTime(layover.endDate, layover.endTime);

            const segFromObj = i === 0
                ? values.fromObject
                : values.layovers[i - 1].toObject;

            const resolvedToObj = layover.toObject
                || (layover.toCode ? { code: layover.toCode, label: layover.toCode, labelAr: layover.toCode } : null);

            segments.push(
                makeSegment(
                    i + 1,
                    layover.segmentFlightNumber || values.flightNumber,
                    layover.airlineObject || values.airlineObject,
                    segFromObj,
                    segFromISO,
                    resolvedToObj,
                    segToISO,
                    layover.terminal,
                )
            );

            if (isLast) {
                const lastDepartISO = layover.departureDate
                    ? mergeDateAndTime(layover.departureDate, layover.departureTime || layover.endTime)
                    : segToISO;

                segments.push(
                    makeSegment(
                        i + 2,
                        layover.segmentFlightNumber || values.flightNumber,
                        layover.airlineObject || values.airlineObject,
                        resolvedToObj,
                        lastDepartISO,
                        values.toObject,
                        endDateTime,
                        layover.terminal,
                    )
                );
            }

            const arrivalAtTransit = segToISO;
            const departureFromTransit = isLast
                ? (layover.departureDate
                    ? mergeDateAndTime(layover.departureDate, layover.departureTime || layover.endTime)
                    : segToISO)
                : mergeDateAndTime(values.layovers[i + 1].startDate, values.layovers[i + 1].startTime);

            const layoverMinutes = calcDuration(arrivalAtTransit, departureFromTransit);
            const hours = Math.floor(layoverMinutes / 60);

            transitDetails.push({
                transitAirport: layover.toObject?.code || layover.toCode,
                transitAirportName: layover.toObject?.label || layover.toCode,
                layoverMinutes,
                layoverHours: hours,
                layoverDisplay: formatLayoverDisplay(layoverMinutes),
            });
        });

        return { ...basePayload, segments, transitDetails };
    }

    // ✅ One Way
    return {
        ...basePayload,
        segments: [
            makeSegment(
                1,
                values.flightNumber,
                values.airlineObject,
                values.fromObject,
                startDateTime,
                values.toObject,
                endDateTime,
            ),
        ],
        transitDetails: [],
    };
};

export { transformFormToJSON };