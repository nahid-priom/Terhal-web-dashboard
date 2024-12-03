import * as Yup from 'yup';

const EditAgencySchema = Yup.object().shape({
  firstName: Yup.string().optional(),
  lastName: Yup.string().optional(),
  username: Yup.string().required('Username is required'),
  whatsappPhone: Yup.string().required('whatsapp Phone is required'),
  email: Yup.string().optional(),
  agencyName: Yup.string().required(),
  role: Yup.string().default('agency'),
  status: Yup.string().default('active'),
  avatar: Yup.string().optional(),
  description: Yup.string().optional(),
  banner: Yup.string().optional(),
  password: Yup.string()
    .optional(),
});

export default EditAgencySchema;
