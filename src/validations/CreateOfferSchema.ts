import * as Yup from 'yup';

const CreateOfferSchema = (v: (key: any) => any, role: string | null) =>
  Yup.object().shape({
    name: Yup.string().required(v('validationMessages.nameIsRequired')),
    nameAr: Yup.string().required(v('validationMessages.nameArIsRequired')),
    price: Yup.object().shape({
      adult: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .required(v('validationMessages.priceForAdultIsRequired')),
      children: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .required(v('validationMessages.priceForChildrenIsRequired')),
      infant: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .required(v('validationMessages.priceForInfantIsRequired')),
    }),
    quantity: Yup.number()
      .transform(value => (Number.isNaN(value) ? undefined : value))
      .integer()
      .min(1, v('validationMessages.mustBeGreaterThanZero'))
      .required(v('validationMessages.quantityIsRequired')),
    status: Yup.string().optional().default('active'),
    roundTrip: Yup.boolean().optional().default(false),
    startDate: Yup.date().required(v('validationMessages.startDateIsRequired')),
    endDate: Yup.date()
      .nullable()
      .when(['offerType', 'roundTrip'], {
        is: (offerType: string, roundTrip: boolean) => {
          return offerType === 'flightOnly' && roundTrip === false;
        },
        then: (schema) => schema.optional(),
        otherwise: (schema) => schema.required(v('validationMessages.endDateIsRequired')),
      })
      .when(['offerType', 'roundTrip'], {
        is: (offerType: string, roundTrip: boolean) => {
          return offerType === 'flightOnly' && roundTrip === false;
        },
        then: (schema) => schema.optional(),
        otherwise: (schema) => schema.min(Yup.ref('startDate'), v('validationMessages.endDateMustBeAfterStartDate')),
      }),
    agency: Yup.string()
      .when([], {
        is: () => role === 'admin', // Only required if role is "admin"
        then: schema => schema.required(v('validationMessages.agencyIsRequired')),
        otherwise: schema => schema.optional(),
      }),
    // accept either legacy single category or new categories array
    category: Yup.string().optional(),
    isRefundable: Yup.boolean().default(false).optional(),
    categories: Yup.array().of(Yup.string()).min(1, v('validationMessages.categoryIsRequired')).required(v('validationMessages.categoryIsRequired')),
    from: Yup.string().optional(),
    fromCode: Yup.string()
      .when('offerType', {
        is: (offerType: string) => offerType === 'hotelOnly',
        then: (schema) => schema.optional(),
        otherwise: (schema) => schema.required(v('validationMessages.fromWhereIsRequired')),
      }),
    hour: Yup.string().optional(),
    returnHour: Yup.string().optional(),
    toCode: Yup.string().required(v('validationMessages.toWhereIsRequired')),
    to: Yup.string().optional(),
    offerType: Yup.string().required(v('validationMessages.typeOfPackageIsRequired')),
    airlineCode: Yup.string().optional(),
    returnAirlineCode: Yup.string().optional(),
    servicesIncluded: Yup.object().optional().shape({
      flights: Yup.array()
        .of(
          Yup.object().shape({
            id: Yup.string().optional(),
            flightId: Yup.string().optional(),
            flightNumber: Yup.string().optional(),
            class: Yup.string().optional(),
            // Preserve luggage (kg) aggregated at flight level
            luggage: Yup.number().optional(),
            // Preserve number of pieces aggregated at flight level
            pieces: Yup.number().optional(),
            carryOnIncluded: Yup.boolean().optional(),
            baggageIncluded: Yup.boolean().optional(),
            nonExchangeable: Yup.boolean().optional(),
            nonRefundable: Yup.boolean().optional(),
            flightType: Yup.string().optional(),
            segments: Yup.array().of(
              Yup.object().shape({
                segmentNumber: Yup.number().optional(),
                flightNumber: Yup.string().optional(),
                airline: Yup.string().optional(),
                luggageKG: Yup.number().optional(),
                from: Yup.object().shape({
                  city: Yup.string().optional(),
                  date: Yup.string().optional(),
                  hour: Yup.string().optional(),
                }),
                to: Yup.object().shape({
                  city: Yup.string().optional(),
                  date: Yup.string().optional(),
                  hour: Yup.string().optional(),
                }),
                durationMinutes: Yup.number().optional(),
                class: Yup.string().optional(),
              }),
            ),
          }),
        )
        .when('offerType', {
          is: (offerType: string) => offerType === 'fullPackage' || offerType === 'flightOnly',
          then: (schema) => schema
            .min(1, v('validationMessages.atLeastOneFlightRequired'))
            .test('departure-flight-required', v('validationMessages.departureFlightRequired'), function(flights) {
              if (!flights || flights.length === 0) {
                return this.createError({
                  message: v('validationMessages.departureFlightRequired'),
                });
              }
              
              // Check if there's at least one departure flight
              const hasDepartureFlight = flights.some((flight: any) => 
                flight && (flight.flightType === 'departure' || !flight.flightType)
              );
              
              if (!hasDepartureFlight) {
                return this.createError({
                  message: v('validationMessages.departureFlightRequired'),
                });
              }
              
              return true;
            }),
          otherwise: (schema) => schema.optional(),
        }),
      hotel: Yup.object().shape({
        data: Yup.string()
          .when('offerType', {
            is: (offerType: string) => offerType === 'fullPackage' || offerType === 'hotelOnly',
            then: (schema) => schema.required(v('validationMessages.hotelRequired')),
            otherwise: (schema) => schema.optional(),
          }),
        room: Yup.object().optional(),
      }),
    }),
  });

export default CreateOfferSchema;
