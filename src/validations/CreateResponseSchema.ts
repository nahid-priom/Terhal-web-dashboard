import * as Yup from 'yup';

const CreateResponseSchema = () =>
  Yup.object().shape({
    name: Yup.string().optional(),
    toCode: Yup.string().optional(),
    status: Yup.string().optional(),
    from: Yup.string().optional(),
    to: Yup.string().optional(),
    fromCode: Yup.string().optional(),
    description: Yup.string().optional(),
    startDate: Yup.date()
      .nullable()
      .notRequired(),
    agency: Yup.string().optional(),
    endDate: Yup.date()
      .nullable()
      .notRequired(),
    category: Yup.string().optional(),
    offerType: Yup.string().optional(),
    expiredHours: Yup.number()
      .transform((value, originalValue) => {
        return originalValue.trim() === '' ? undefined : value;
      })
      .typeError('Expired Hours must be a valid number')
      .required('Expired Hours  is required'),
    totalPrice: Yup.number()
      .transform((value, originalValue) => {
        return originalValue.trim() === '' ? undefined : value;
      })
      .typeError('Total price must be a valid number')
      .required('Total price is required'),
    price: Yup.object().shape({
      adult: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
      children: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
      infant: Yup.number()
        .transform(value => (Number.isNaN(value) ? undefined : value))
        .optional(),
    }),
    servicesIncluded: Yup.object().optional().shape({
      hotel: Yup.object().shape({
        data: Yup.string().optional(),
        roomType: Yup.string().optional(),
      }),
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
    }),
  });

export default CreateResponseSchema;
