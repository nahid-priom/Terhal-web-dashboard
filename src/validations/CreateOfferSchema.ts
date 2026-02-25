import * as Yup from 'yup';

const OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;
const isValidObjectId = (s: unknown): boolean =>
  typeof s === 'string' && OBJECT_ID_REGEX.test(s);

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
    notes: Yup.string().optional(),
    note: Yup.string().optional(),
    notesAr: Yup.string().optional(),
    personsCount: Yup.number().default(1).optional(),
    images: Yup.array()
      .of(
        Yup.mixed().test(
          'image-item',
          v('validationMessages.invalidImageId') ?? 'Invalid image. Allowed: PNG, JPG, JPEG up to 10MB.',
          (value) => {
            if (value == null) return false;
            if (typeof value === 'string') return isValidObjectId(value);
            if (typeof value === 'object' && value !== null && 'id' in value)
              return isValidObjectId((value as { id: unknown }).id);
            return false;
          },
        ),
      )
      .optional(),
    videos: Yup.array()
      .of(
        Yup.string().matches(
          OBJECT_ID_REGEX,
          v('validationMessages.invalidVideoId') ?? 'Invalid video. Videos up to 50MB each, max 3.',
        ),
      )
      .max(3, v('validationMessages.videosMax3') ?? 'Maximum 3 videos allowed. Videos up to 50MB each.')
      .optional(),
  // .required(v('validationMessages.noteIsRequired'))
  // .max(500, v('validationMessages.noteMaxLength')),
    quantity: Yup.number()
      .transform(value => (Number.isNaN(value) ? undefined : value))
      .integer()
      .min(1, v('validationMessages.mustBeGreaterThanZero'))
      .required(v('validationMessages.quantityIsRequired')),
    status: Yup.string().optional().default('active'),
    roundTrip: Yup.boolean().optional().default(false),
    startDate: Yup.date().required(v('validationMessages.startDateIsRequired')),
    expiredDate: Yup.string().required('Expiration date is required'),
    endDate: Yup.date()
      .nullable()
      .when(['offerType', 'roundTrip'], {
        is: (offerType: string, roundTrip: boolean) =>
          offerType === 'flightOnly' && roundTrip === false,
        then: schema => schema.optional(),
        otherwise: schema =>
          schema.required(v('validationMessages.endDateIsRequired')),
      })
      .when(['offerType', 'roundTrip'], {
        is: (offerType: string, roundTrip: boolean) =>
          offerType === 'flightOnly' && roundTrip === false,
        then: schema => schema.optional(),
        otherwise: schema =>
          schema.min(
            Yup.ref('startDate'),
            v('validationMessages.endDateMustBeAfterStartDate'),
          ),
      }),
    agency: Yup.string().when([], {
      is: () => role === 'admin',
      then: schema => schema.required(v('validationMessages.agencyIsRequired')),
      otherwise: schema => schema.optional(),
    }),
    category: Yup.array()
      .of(Yup.string())
      .min(1, v('validationMessages.categoryIsRequired'))
      .required(v('validationMessages.categoryIsRequired')),
    isRefundable: Yup.boolean().default(false).optional(),
    // categories: Yup.array()
    //   .of(Yup.string())
    //   .min(1, v('validationMessages.categoryIsRequired'))
    //   .required(v('validationMessages.categoryIsRequired')),
    from: Yup.string().optional(),
    fromCode: Yup.string().when('offerType', {
      is: (offerType: string) => offerType === 'hotelOnly',
      then: schema => schema.optional(),
      otherwise: schema => schema.required(v('validationMessages.fromWhereIsRequired')),
    }),
    hour: Yup.string().optional(),
    returnHour: Yup.string().optional(),
    toCode: Yup.string().required(v('validationMessages.toWhereIsRequired')),
    to: Yup.string().optional(),
    hotelCity: Yup.string().optional(),
    offerType: Yup.string().required(v('validationMessages.typeOfPackageIsRequired')),
    hotelCityCode: Yup.string().optional(),
    hotelCity: Yup.string()
      .trim()
      .when('offerType', {
        is: (offerType: string) => offerType === 'fullPackage' || offerType === 'hotelOnly',
        then: schema => schema.required(v('validationMessages.toWhereIsRequired')),
        otherwise: schema => schema.optional().transform(() => undefined),
      }),
    airlineCode: Yup.string().optional(),
    returnAirlineCode: Yup.string().optional(),

    servicesIncluded: Yup.object()
      .required(v('validationMessages.servicesIncludedRequired') ?? 'Services included is required')
      .shape({
      flights: Yup.array()
        .of(
          Yup.object().shape({
            id: Yup.string().optional(),
            flightId: Yup.string().optional(),
            flightNumber: Yup.string().optional(),
            class: Yup.string().optional(),
            luggage: Yup.number().optional(),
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
          is: (offerType: string) =>
            offerType === 'fullPackage' || offerType === 'flightOnly',
          then: schema =>
            schema
              .min(1, v('validationMessages.atLeastOneFlightRequired'))
              .test(
                'departure-flight-required',
                v('validationMessages.departureFlightRequired'),
                function (flights) {
                  if (!flights || flights.length === 0) return false;
                  return flights.some(
                    (flight: any) =>
                      flight && (flight.flightType === 'departure' || !flight.flightType),
                  );
                },
              ),
          otherwise: schema => schema.optional(),
        }),

     hotel: Yup.object().shape({
        data: Yup.string().when('offerType', {
          is: (offerType: string) =>
            offerType === 'fullPackage' || offerType === 'hotelOnly',
          then: schema => schema.required(v('validationMessages.hotelRequired')),
          otherwise: schema => schema.optional(),
        }),

        //  Room (moved here inside hotel)
        room: Yup.array().of(Yup.object()).optional(),
        // rooms: Yup.array().of(Yup.object()).optional(),

        //  Rooms available in the offer
        availableRoomTypes: Yup.array()
          .of(Yup.string())
          .when('offerType', {
            is: (offerType: string) =>
              offerType === 'fullPackage' || offerType === 'hotelOnly',
            then: schema =>
              schema
                .min(1, v('validationMessages.atLeastOneRoomTypeRequired'))
                .required(v('validationMessages.atLeastOneRoomTypeRequired')),
            otherwise: schema => schema.optional(),
          }),

        roomAvailability: Yup.object()
         .optional()
      }),

    }),
  });


export default CreateOfferSchema;
