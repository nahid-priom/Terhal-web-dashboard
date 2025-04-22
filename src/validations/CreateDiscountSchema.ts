import * as Yup from 'yup';

const CreateDiscountSchema = (t: (key: any) => any) =>
  Yup.object().shape({
    code: Yup.string().required(t('validationMessages.isRequired')),
    type: Yup.string().oneOf(['percentage', 'fixed_amount']).required(t('validationMessages.isRequired')),
    percentageValue: Yup.number().when('type', {
      is: 'percentage',
      then: (schema) => schema.required(t('validationMessages.isRequired')),
      otherwise: (schema) => schema.optional(),
    }),
    fixedAmount: Yup.number().when('type', {
      is: 'fixed_amount',
      then: (schema) => schema.required(t('validationMessages.isRequired')),
      otherwise: (schema) => schema.optional(),
    }),
    minimumPurchaseAmount: Yup.number().optional(),
    maximumDiscountAmount: Yup.number().optional(),
    expiresAt: Yup.date().required(t('validationMessages.isRequired')),
    maxUsage: Yup.number().required(t('validationMessages.isRequired')),
  });

export default CreateDiscountSchema; 