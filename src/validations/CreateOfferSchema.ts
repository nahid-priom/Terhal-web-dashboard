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
});

export default CreateOfferSchema;
