import * as Yup from 'yup';

const LoginOtpSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    otp: Yup.string()
      .required(v('otpIsRequired')),
  });

export default LoginOtpSchema;
