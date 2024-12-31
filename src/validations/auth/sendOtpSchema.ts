import * as Yup from 'yup';

const SendOtpSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    phone: Yup.string()
      .matches(/^\+\d{7,19}$/, v('invalidPhoneNumber')) // Ensure full phone number format
      .required(v('phoneNumberIsRequired')),
  });

export default SendOtpSchema;
