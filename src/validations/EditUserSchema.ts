import { createPhoneValidationSchema } from '@/utils/phoneValidation';
import * as Yup from 'yup';

const EditUserSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    firstName: Yup.string().optional(),
    lastName: Yup.string().optional(),
    phone: createPhoneValidationSchema(v, 'IR'), // Using Iran as default country code
    email: Yup.string()
      .email(v('validationMessages.invalidEmailFormat'))
      .optional(),
    agencyName: Yup.string().optional(),
    description: Yup.string().optional(),
    nationality: Yup.string().optional(),
    gender: Yup.string().optional(),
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
