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
    username: Yup.string().optional(),

    role: Yup.string().default('agency'),
    status: Yup.string().default('active'),

    avatar: Yup.string().optional(),
    banner: Yup.string().optional(),
    description: Yup.string().optional(),

    password: Yup.string()
      .optional()
      .test(
        'password-length',
        v('validationMessages.passwordIsTooShort'),
        function (value) {
          if (!value || value.length === 0) return true; // optional
          return value.length >= 8; // must be at least 8 chars if provided
        }
      ),

    confirmPassword: Yup.string()
      .optional()
      .oneOf([Yup.ref('password')], v('validationMessages.passwordsDoNotMatch')),

    isOnline: Yup.boolean().default(false),

    // Newly added fields
    // verificationStatus: Yup.string()
    // .default("verified")
    //   .oneOf(['pending', 'verified', 'rejected'], v('validationMessages.invalidVerificationStatus')),
    //   // .required(v('validationMessages.verificationStatusIsRequired')),

    licenseNumber: Yup.string()
      .required(v('validationMessages.licenseNumberIsRequired'))
      .matches(/^[A-Za-z0-9-]{3,30}$/, v('validationMessages.invalidLicenseNumber')),

    companyAddress: Yup.string()
      .required(v('validationMessages.companyAddressIsRequired'))
      .max(200, v('validationMessages.companyAddressTooLong')),

    companyCity: Yup.string()
      .required(v('validationMessages.companyCityIsRequired'))
      .max(100, v('validationMessages.companyCityTooLong')),

    companyStreet: Yup.string()
      .required(v('validationMessages.companyStreetIsRequired'))
      .max(100, v('validationMessages.companyStreetTooLong')),

    companyZIP: Yup.string()
      .required(v('validationMessages.companyZIPIsRequired'))
      .matches(/^\d{4,10}$/, v('validationMessages.invalidZIPCode')),

    // termsAndConditions: Yup.boolean()
    // .default(false)
    //   .oneOf([false], v('validationMessages.mustAcceptTerms'))
  });

export default EditAgencySchema;
