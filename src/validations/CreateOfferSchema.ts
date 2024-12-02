import * as Yup from 'yup';

const CreateOfferSchema = Yup.object().shape({
  name: Yup.string().required('name is required'),
  price: Yup.object().shape({
    adult: Yup.number().required('Price for adult is required!'),
    children: Yup.number().required('Price for children is required!'),
    infant: Yup.number().required('Price for infant is required!'),
  }),
  destination: Yup.string().required(),
  status: Yup.string().default('active'),
  startDate: Yup.string().required(),
  endDate: Yup.string().required('end date is required'),
  agency: Yup.string().optional(),
  category: Yup.string().optional(),
  offerType: Yup.string().optional(),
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
        flightType: Yup.string().required('Flight type is required'),
        segments: Yup.array().of(
          Yup.object().shape({
            segmentNumber: Yup.number().optional(),
            flightNumber: Yup.string().optional(),
            airline: Yup.string().required(),
            luggageKG: Yup.number().required(),
            from: Yup.object().shape({
              airport: Yup.string().required(),
              destination: Yup.string().required(),
              date: Yup.string().required(),
              hour: Yup.string().required(),
            }),
            to: Yup.object().shape({
              airport: Yup.string().required(),
              destination: Yup.string().required(),
              date: Yup.string().required(),
              hour: Yup.string().required(),
            }),
            departureTime: Yup.string().optional(),
            arrivalTime: Yup.string().optional(),
            durationMinutes: Yup.number().optional(),
            class: Yup.string().required(),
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
