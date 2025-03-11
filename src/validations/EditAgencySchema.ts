import * as Yup from 'yup';

const EditAgencySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    username: Yup.string().required(v('validationMessages.usernameIsRequired')),
    phone: Yup.string().required(v('validationMessages.whatsappPhoneIsRequired')),
    email: Yup.string().optional(),
    agencyName: Yup.string().required(v('validationMessages.agencyNameIsRequired')),
    role: Yup.string().default('agency'),
    status: Yup.string().default('active'),
    avatar: Yup.string().optional(),
    description: Yup.string().optional(),
    banner: Yup.string().optional(),
    password: Yup.string()
      .optional(),
  });

export default EditAgencySchema;
