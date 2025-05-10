import * as Yup from 'yup';

const CreateBannerSchema = (v: (key: any) => any) =>
  Yup.object().shape({
    nameAr: Yup.string().required(v('validationMessages.nameArIsRequired')),
    nameEn: Yup.string().required(v('validationMessages.nameEnIsRequired')),
    url: Yup.string().required(v('validationMessages.urlIsRequired')),
    visibility: Yup.boolean().optional(),
  });

export default CreateBannerSchema;
