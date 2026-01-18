import { createPhoneValidationSchema } from '@/utils/phoneValidation';
import * as Yup from 'yup';
import * as yup from "yup";

export const EditAdminProfileSchema = (t: any) =>
  yup.object({
     firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    phone: createPhoneValidationSchema(t, 'IR'), // Using Iran as default country code

    email: Yup.string()
      .email(t('validationMessages.invalidEmailFormat'))
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        t('validationMessages.invalidEmailPattern')
      )
      .optional(),

   avatar: Yup.string().optional(),

    description: Yup.string().optional(),

    preferredLang: yup
      .string()
      .required(),

    gender: yup
      .string()
      .oneOf(["male", "female"])
      .nullable(),

    birthdate: yup
      .string()
      .nullable(),

    isOnline: yup.boolean(),

   
    password: Yup.string()
      .optional()
      .test(
        'password-length',
        t('validationMessages.passwordIsTooShort'),
        function (value) {
          if (!value || value.length === 0) return true; // optional
          return value.length >= 8; // must be at least 8 chars if provided
        }
      ),

    confirmPassword: Yup.string()
      .optional()
      .oneOf([Yup.ref('password')], t('validationMessages.passwordsDoNotMatch')),

  });

  ;

const EditAgencySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    extraEmails:Yup.array(Yup.string().email(v('validationMessages.invalidEmailFormat'))),
    phone: createPhoneValidationSchema(v, 'IR'), // Using Iran as default country code

    email: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        v('validationMessages.invalidEmailPattern')
      )
      .optional(),

    agencyName: Yup.string().required(v('validationMessages.agencyNameIsRequired')),
    username: Yup.string().optional(),

    role: Yup.string().default('agency'),
    status: Yup.string().default('active'),

    avatar: Yup.string().optional(),
    banner: Yup.string().optional(),
    description: Yup.string().optional(),

    password: Yup.string()
      .optional()
      .test('password-length', v('validationMessages.passwordIsTooShort'), value => {
        if (!value) return true;
        return value.length >= 8;
      }),

    ibanNumber: Yup.string()
      .required(v("validationMessages.iban_required"))
      .test("no-spaces", v("validationMessages.no_spaces_allowed"), value =>
        value ? !/\s/.test(value) : true
      ),

    confirmPassword: Yup.string()
      .optional()
      .oneOf([Yup.ref('password')], v('validationMessages.passwordsDoNotMatch')),

    isOnline: Yup.boolean().default(false),

    licenseNumber: Yup.string()
      .matches(/^[A-Za-z0-9-]{3,30}$/, v('validationMessages.invalidLicenseNumber'))
      .optional(),

    companyAddress: Yup.string()
      .max(200, v('validationMessages.companyAddressTooLong'))
      .optional(),

    companyCity: Yup.string()
      .max(100, v('validationMessages.companyCityTooLong'))
      .optional(),

    companyStreet: Yup.string()
      .max(100, v('validationMessages.companyStreetTooLong'))
      .optional(),

    companyZIP: Yup.string()
      .matches(/^\d{4,10}$/, v('validationMessages.invalidZIPCode'))
      .optional(),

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

export default EditAgencySchema;
