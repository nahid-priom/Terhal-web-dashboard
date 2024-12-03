import * as Yup from 'yup';

const CreateAgencySchema = Yup.object().shape({
  firstName: Yup.string().optional(),
  lastName: Yup.string().optional(),
  username: Yup.string().required('Username is required'),
  whatsappPhone: Yup.string().required('whatsapp phone is required'),
  email: Yup.string().optional(),
  agencyName: Yup.string().required(),
  role: Yup.string().default('agency'),
  status: Yup.string().default('active'),
  avatar: Yup.string().optional(),
  description: Yup.string().optional(),
  banner: Yup.string().optional(),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

export default CreateAgencySchema;
