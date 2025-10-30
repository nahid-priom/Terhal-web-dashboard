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
    agencyCode: Yup.string()
      .required(v("validationMessages.agencyCodeIsRequired")),

    identifier: Yup.string()
      .email(v("validationMessages.invalidEmailFormat"))
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        v("validationMessages.invalidEmailTemplate")
      )
      .required(v("validationMessages.usernameIsRequired")),

    password: Yup.string()
      .min(8, v("validationMessages.passwordIsTooShort"))
      .required(v("validationMessages.passwordIsRequired")),
  });