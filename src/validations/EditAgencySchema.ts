import { createPhoneValidationSchema } from '@/utils/phoneValidation';
import * as Yup from 'yup';

const EditAgencySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    phone: createPhoneValidationSchema(v, 'IR'), // Using Iran as default country code
    email: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        v('validationMessages.invalidEmailPattern')
      )
      .optional(),
    agencyName: Yup.string().required(v('validationMessages.agencyNameIsRequired')),
    role: Yup.string().default('agency'),
    status: Yup.string().default('active'),
    avatar: Yup.string().optional(),
    description: Yup.string().optional(),
    banner: Yup.string().optional(),
    password: Yup.string()
      .optional()
      .test('password-length', v('validationMessages.passwordIsTooShort'), function(value) {
        if (!value || value.length === 0) {
          return true; // Password is optional, so empty/null is valid
        }
        return value.length >= 8; // If password has value, it must be at least 8 characters
      }),
    confirmPassword: Yup.string()
      .optional()
      .oneOf([Yup.ref('password')], v('validationMessages.passwordsDoNotMatch')),
    isOnline:Yup.boolean().default(false),
  });

export default EditAgencySchema;
