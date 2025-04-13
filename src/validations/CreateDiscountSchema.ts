import * as Yup from 'yup';

const CreateDiscountSchema = (t: (key: any) => any) =>
  Yup.object().shape({
    name: Yup.string().required(t('validationMessages.nameIsRequired')),

  });

export default CreateDiscountSchema; 