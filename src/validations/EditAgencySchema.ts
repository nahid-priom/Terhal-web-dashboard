import { createPhoneValidationSchema } from '@/utils/phoneValidation';
import * as Yup from 'yup';

const EditAgencySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    phone: createPhoneValidationSchema(v, 'IR'), // Using Iran as default country code
    email: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .optional(),
    agencyName: Yup.string().required(v('validationMessages.agencyNameIsRequired')),
    role: Yup.string().default('agency'),
    status: Yup.string().default('active'),
    avatar: Yup.string().optional(),
    description: Yup.string().optional(),
    banner: Yup.string().optional(),
    password: Yup.string()
      .optional(),
    confirmPassword: Yup.string()
      .optional()
      .oneOf([Yup.ref('password')], 'Passwords must match'),
  });

export default EditAgencySchema;
