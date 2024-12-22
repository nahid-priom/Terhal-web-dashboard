import * as Yup from 'yup';

const CreateOfferSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    name: Yup.string().required(v('nameIsRequired')),
    price: Yup.object().shape({
      adult: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .required(v('priceForAdultIsRequired')),
      children: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
      infant: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
    }),
    status: Yup.string().optional().default('active'),
    startDate: Yup.string().required(v('startDateIsRequired')),
    endDate: Yup.string().required(v('endDateIsRequired')),
    agency: Yup.string().required(v('agencyIsRequired')),
    category: Yup.string().required(v('categoryIsRequired')),
    from: Yup.string().required(v('fromWhereIsRequired')),
    fromCode: Yup.string().optional(),
    hour: Yup.string().optional(),
    returnHour: Yup.string().optional(),
    to: Yup.string().required(v('toWhereIsRequired')),
    toCode: Yup.string().optional(),
    offerType: Yup.string().required(v('typeOfPackageIsRequired')),
    airlineCode: Yup.string().optional(),
    returnAirlineCode: Yup.string().optional(),
    servicesIncluded: Yup.object().optional().shape({
      flights: Yup.array().of(
        Yup.object().shape({
          id: Yup.string().optional(),
          flightId: Yup.string().optional(),
          flightNumber: Yup.string().optional(),
          class: Yup.string().optional(),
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
      ),
      hotel: Yup.object().shape({
        data: Yup.string().optional(),
        roomType: Yup.string().optional(),
      }),
    }),
  });

export default CreateOfferSchema;
