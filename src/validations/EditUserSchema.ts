import { validatePhoneNumber } from '@/utils/phoneValidation';
import * as Yup from 'yup';

const EditUserSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    phone: Yup.string().required(v('validationMessages.phoneIsRequired')).test(
      'is-valid-phone',
      v('validationMessages.invalidPhoneNumber'),
      (value) => {
        if (!value) return true; // Allow empty values
        return validatePhoneNumber(value, 'IR');
      }
    ),
    email: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .required(v('validationMessages.emailIsRequired')),
    agencyName: Yup.string().optional(),
    description: Yup.string().optional(),
    nationality: Yup.string().required(v('validationMessages.nationalityIsRequired')),
    gender: Yup.string().required(v('validationMessages.genderIsRequired')),
    birthdate: Yup.date()
      .nullable()
      .optional()
      .test('not-future', v('validationMessages.birthdateCannotBeInFuture'), function(value) {
        if (!value) return true; // Allow null/undefined values
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Set to end of today
        return value <= today;
      })
      .test('valid-age', v('validationMessages.birthdateMustBeRealistic'), function(value) {
        if (!value) return true; // Allow null/undefined values
        const today = new Date();
        const maxAge = new Date(today.getFullYear() - 150, today.getMonth(), today.getDate());
        return value >= maxAge;
      }),
  });

export default EditUserSchema;
