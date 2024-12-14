import * as Yup from 'yup';

const CreateOfferSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    name: Yup.string().required(v('nameIsRequired')),
    price: Yup.object().shape({
      adult: Yup.number()
        .transform(value => (isNaN(value) ? undefined : value))
        .required(v('priceForAdultIsRequired')),
      children: Yup.number()
        .transform(value => (isNaN(value) ? undefined : value))
        .optional(),
      infant: Yup.number()
        .transform(value => (isNaN(value) ? undefined : value))
        .optional(),
    }),
    destination: Yup.string().required(v('destinationIsRequired')),
    status: Yup.string().default('active'),
    startDate: Yup.string().required(v('startDateIsRequired')),
    endDate: Yup.string().required(v('endDateIsRequired')),
    agency: Yup.string().required(v('agencyIsRequired')),
    category: Yup.string().required(v('categoryIsRequired')),
    fromWhere: Yup.string().required(v('fromWhereIsRequired')),
    toWhere: Yup.string().required(v('toWhereIsRequired')),
    offerType: Yup.string().required(v('typeOfPackageIsRequired')),
    servicesIncluded: Yup.object().shape({
      flights: Yup.array().of(
        Yup.object().shape({
          id: Yup.string().optional(),
          flightNumber: Yup.string().optional(),
          class: Yup.string().optional(),
          carryOnIncluded: Yup.boolean().optional(),
          baggageIncluded: Yup.boolean().optional(),
          nonExchangeable: Yup.boolean().optional(),
          nonRefundable: Yup.boolean().optional(),
          fareDetails: Yup.object().shape({
            price: Yup.number().optional(),
            currency: Yup.string().optional(),
            fareRules: Yup.string().optional(),
          }),
          flightType: Yup.string().required(v('flightTypeIsRequired')),
          segments: Yup.array().of(
            Yup.object().shape({
              segmentNumber: Yup.number().optional(),
              flightNumber: Yup.string().optional(),
              airline: Yup.string().required(v('airlineIsRequired')),
              luggageKG: Yup.number().required(v('luggageIsRequired')),
              from: Yup.object().shape({
                airport: Yup.string().required(v('fromAirportIsRequired')),
                destination: Yup.string().required(v('fromDestinationIsRequired')),
                date: Yup.string().required(v('fromDateIsRequired')),
                hour: Yup.string().required(v('fromHourIsRequired')),
              }),
              to: Yup.object().shape({
                airport: Yup.string().required(v('toAirportIsRequired')),
                destination: Yup.string().required(v('toDestinationIsRequired')),
                date: Yup.string().required(v('toDateIsRequired')),
                hour: Yup.string().required(v('toHourIsRequired')),
              }),
              departureTime: Yup.string().optional(),
              arrivalTime: Yup.string().optional(),
              durationMinutes: Yup.number().optional(),
              class: Yup.string().required(v('classIsRequired')),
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
