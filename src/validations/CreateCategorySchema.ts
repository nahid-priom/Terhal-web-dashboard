import * as Yup from 'yup';

const CreateCategorySchema = (v: (key: any) => any) =>
  Yup.object().shape({
    nameAr: Yup.string().required(v('validationMessages.nameArIsRequired')),
    nameEn: Yup.string().required(v('validationMessages.nameEnIsRequired')),
    icon: Yup.string().optional(),
    isVisible: Yup.boolean().default(true),
  });

export default CreateCategorySchema;
