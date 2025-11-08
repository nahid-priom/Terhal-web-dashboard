import * as Yup from 'yup';

const LoginSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    identifier: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, v('validationMessages.invalidEmailTemplate'))
      .required(v('validationMessages.usernameIsRequired')),
    password: Yup.string()
      .min(8, v('validationMessages.passwordIsTooShort'))
      .required(v('validationMessages.passwordIsRequired')),
  });

export default LoginSchema;



export const AgencyLoginSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    // Existing fields
    agencyCode: Yup.string()
      .required(v("validationMessages.agencyCodeIsRequired")),

    // identifier: Yup.string()
    //   .email(v("validationMessages.invalidEmailFormat"))
    //   .matches(
    //     /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    //     v("validationMessages.invalidEmailTemplate")
    //   )
    //   .required(v("validationMessages.usernameIsRequired")),

    password: Yup.string()
      .min(8, v("validationMessages.passwordIsTooShort"))
      .required(v("validationMessages.passwordIsRequired")),
      username: Yup.string()
        .required(v("validationMessages.usernameIsRequired")),

    // //  New fields

    // isOnline: Yup.boolean()
    //   .required(v("validationMessages.isOnlineIsRequired")),

    // verificationStatus: Yup.string()
    //   .oneOf(["pending", "verified", "rejected"], v("validationMessages.invalidVerificationStatus"))
    //   .required(v("validationMessages.verificationStatusIsRequired")),

    // licenseNumber: Yup.string()
    //   .required(v("validationMessages.licenseNumberIsRequired")),

    // companyAddress: Yup.string()
    //   .required(v("validationMessages.companyAddressIsRequired")),

    // companyCity: Yup.string()
    //   .required(v("validationMessages.companyCityIsRequired")),

    // companyStreet: Yup.string()
    //   .required(v("validationMessages.companyStreetIsRequired")),

    // companyZIP: Yup.string()
    //   .matches(/^[0-9]{4,10}$/, v("validationMessages.invalidZIP"))
    //   .required(v("validationMessages.companyZIPIsRequired")),

    // termsAndConditions: Yup.boolean()
    //   .oneOf([true], v("validationMessages.mustAcceptTerms")),
  });
