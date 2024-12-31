import * as Yup from 'yup';

const CreateRequestSchema = () =>
  Yup.object().shape({
    from: Yup.string().required('From is required'),
  });

export default CreateRequestSchema;
