import * as Yup from 'yup';

const LoginSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    username: Yup.string().required(v('usernameIsRequired')),
    password: Yup.string()
      .min(6, v('passwordIsTooShort'))
      .required(v('passwordIsRequired')),
  });

export default LoginSchema;
