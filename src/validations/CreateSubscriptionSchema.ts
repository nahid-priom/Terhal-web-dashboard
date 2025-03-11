import * as Yup from 'yup';

const CreateSubscriptionSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    price: Yup.number().required('Amount is required'),
    startDate: Yup.date().required(v('validationMessages.startDateIsRequired')),
    endDate: Yup.date().required(v('validationMessages.endDateIsRequired')),
    notes: Yup.string().optional(),
  });

export default CreateSubscriptionSchema;
