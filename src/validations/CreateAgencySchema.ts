import * as Yup from 'yup';
import { createPhoneValidationSchema } from '@/utils/phoneValidation';

const CreateAgencySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),

    phone: createPhoneValidationSchema(v, 'IR'),

    email: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .required(v('validationMessages.emailIsRequired')),

    ibanNumber: Yup.string()
      .required(v("validationMessages.iban_required"))
      .test("no-spaces", v("validationMessages.no_spaces_allowed"), value =>
        value ? !/\s/.test(value) : true
      ),

    agencyName: Yup.string().required(v('validationMessages.agencyNameIsRequired')),
    role: Yup.string().default('agency'),
    status: Yup.string().optional(),

    avatar: Yup.string().optional(),
    description: Yup.string().optional(),
    banner: Yup.string().optional(),

    password: Yup.string()
      .min(8, v('validationMessages.passwordIsTooShort'))
      .required(v('validationMessages.passwordIsRequired')),

    /* NEW */

    contacts: Yup.array()
      .of(
        Yup.object({
          type: Yup.string().optional(),
          name: Yup.string().optional(),
          email: Yup.string().email(v('validationMessages.invalidEmailFormat')).optional(),
          phone: Yup.string().optional() 
        }).optional()
      )
      .optional()
      .nullable(),


    socialMedia: Yup.object({
      instagram: Yup.string().url(v('validationMessages.invalidUrl')).optional(),
      meta: Yup.string().url(v('validationMessages.invalidUrl')).optional(),
      snapchat: Yup.string().optional(),
      tiktok: Yup.string().optional(),
    }).optional(),
  });


export default CreateAgencySchema;
