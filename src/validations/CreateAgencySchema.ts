import * as Yup from 'yup';

const CreateAgencySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    phone: Yup.string()
      .matches(/^\d+$/, v('validationMessages.phoneNumberMustBeNumeric'))
      .min(10, v('validationMessages.phoneNumberTooShort'))
      .max(10, v('validationMessages.phoneNumberTooLong'))
      .required(v('validationMessages.whatsappPhoneIsRequired')),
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
      .min(6, v('validationMessages.passwordIsTooShort'))
      .required(v('validationMessages.passwordIsRequired')),
  });
export default CreateAgencySchema;
