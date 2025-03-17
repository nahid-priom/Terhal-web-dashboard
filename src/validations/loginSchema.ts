import * as Yup from 'yup';

const LoginSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    username: Yup.string().required(v('validationMessages.usernameIsRequired')),
    password: Yup.string()
      .min(6, v('validationMessages.passwordIsTooShort'))
      .required(v('validationMessages.passwordIsRequired')),
  });

export default LoginSchema;
