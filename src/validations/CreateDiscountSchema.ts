import * as Yup from 'yup';

const CreateDiscountSchema = (t: (key: any) => any) =>
  Yup.object().shape({
    type: Yup.string().required(t('validationMessages.nameIsRequired')),
    percentageValue: Yup.number().required(t('validationMessages.nameIsRequired')),
    fixedAmount: Yup.number().required(t('validationMessages.nameIsRequired')),
    minimumPurchaseAmount: Yup.number().required(t('validationMessages.nameIsRequired')),
    maximumDiscountAmount: Yup.number().required(t('validationMessages.nameIsRequired')),
    expiresAt: Yup.date().required(t('validationMessages.nameIsRequired')),
    maxUsage: Yup.number().required(t('validationMessages.nameIsRequired')),
  });

export default CreateDiscountSchema; 