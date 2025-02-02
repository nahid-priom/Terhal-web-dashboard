import { useTranslations } from 'next-intl';

const Features = () => {
  const t = useTranslations('translations');

  return (
    <div className="container mx-auto block w-full">
      <div className="my-10 rounded-lg bg-[#F6F6F6] p-10 text-[#5D5D5D]">
        <div className="text-3xl font-semibold">
          {t('landing.features.title')}
        </div>
        <hr />
        <br />

        <div className="mb-5">
          {t('landing.features.des')}
        </div>
        <div className="grid grid-cols-1 gap-4">
          <div className="rounded-2xl bg-white p-4 shadow-2xl">
            {t('landing.features.feature1')}
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-2xl">
            {t('landing.features.feature2')}
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-2xl">
            {t('landing.features.feature3')}
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-2xl">
            {t('landing.features.feature4')}
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-2xl">
            {t('landing.features.feature5')}
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-2xl">
            {t('landing.features.feature6')}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Features;
