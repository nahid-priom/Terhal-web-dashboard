import * as Yup from 'yup';
import { createPhoneValidationSchema } from '@/utils/phoneValidation';

const CreateAgencySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    phone: createPhoneValidationSchema(v, 'IR'), // Using Iran as default country code
    email: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .optional(),
    ibanNumber: Yup.string().required(v("validationMessages.iban_required")).test("no-spaces", v("validationMessages.no_spaces_allowed"), (value) => value ? !/\s/.test(value) : true),
  
    agencyName: Yup.string().required(v('validationMessages.agencyNameIsRequired')),
    role: Yup.string().default('agency'),
    status: Yup.string().default('active'),
    avatar: Yup.string().optional(),
    description: Yup.string().optional(),
    banner: Yup.string().optional(),
    password: Yup.string()
      .min(8, v('validationMessages.passwordIsTooShort'))
      .required(v('validationMessages.passwordIsRequired')),
  });

// Add these keys in your locale files:
// validationMessages.phoneIsRequired: "Phone number is required"
// validationMessages.invalidPhoneNumber: "Please enter a valid phone number for the selected country"

export default CreateAgencySchema;
