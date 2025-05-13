import * as Yup from 'yup';

const CreateDiscountSchema = (t: (key: any) => any) =>
  Yup.object().shape({
    code: Yup.string().required(t('validationMessages.isRequired')),
    type: Yup.string().oneOf(['percentage', 'fixed_amount']).required(t('validationMessages.isRequired')),
    percentageValue: Yup.number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .when('type', {
        is: 'percentage',
        then: (schema) => schema
          .required(t('validationMessages.isRequired'))
          .min(1, t('validationMessages.percentageMustBeGreaterThanZero'))
          .max(99, t('validationMessages.percentageCannotExceed99'))
          .test('is-positive', t('validationMessages.cannotBeNegative'), value => value > 0),
        otherwise: (schema) => schema.optional(),
      }),
    fixedAmount: Yup.number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .when('type', {
        is: 'fixed_amount',
        then: (schema) => schema
          .required(t('validationMessages.isRequired'))
          .min(1, t('validationMessages.amountMustBeGreaterThanZero'))
          .test('is-positive', t('validationMessages.cannotBeNegative'), value => value > 0),
        otherwise: (schema) => schema.optional(),
      }),
    minimumPurchaseAmount: Yup.number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .min(0, t('validationMessages.cannotBeNegative'))
      .optional(),
    maximumDiscountAmount: Yup.number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .min(0, t('validationMessages.cannotBeNegative'))
      .optional(),
    expiresAt: Yup.date()
      .required(t('validationMessages.isRequired'))
      .min(new Date(new Date().setHours(0, 0, 0, 0)), t('validationMessages.dateCannotBeInPast')),
    maxUsage: Yup.number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required(t('validationMessages.isRequired'))
      .min(1, t('validationMessages.mustBeGreaterThanZero'))
      .test('is-positive', t('validationMessages.cannotBeNegative'), value => value > 0),
  });

export default CreateDiscountSchema; 