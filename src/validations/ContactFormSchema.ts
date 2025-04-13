import * as Yup from 'yup';

const ContactFormSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    name: Yup.string().required(v('validationMessages.nameIsRequired')),
    email: Yup.string()
      .email('Invalid email format')
      .required(v('validationMessages.emailIsRequired')),
    message: Yup.string()
      .min(10, 'Message must be at least 10 characters')
      .required(v('validationMessages.messageIsRequired')),
  });

export default ContactFormSchema; 