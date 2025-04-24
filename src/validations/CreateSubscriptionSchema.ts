import * as Yup from 'yup';

const CreateSubscriptionSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    price: Yup.number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Amount is required'),
    startDate: Yup.date().required(v('validationMessages.startDateIsRequired')),
    endDate: Yup.date()
      .required(v('validationMessages.endDateIsRequired'))
      .min(Yup.ref('startDate'), v('validationMessages.endDateMustBeAfterStartDate')),
    notes: Yup.string().optional(),
  });

export default CreateSubscriptionSchema;
