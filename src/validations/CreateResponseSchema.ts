import * as Yup from 'yup';

const CreateResponseSchema = () =>
  Yup.object().shape({
    city: Yup.string().optional(),
    hotelName: Yup.string().optional(),
    features: Yup.string().optional(),
  });

export default CreateResponseSchema;
