export async function generateMetadata(props: { params: { locale: string } }) {
  // const t = await getTranslations({
  //   locale: props.params.locale,
  //   namespace: 'Dashboard',
  // });

    console.log(props.params.locale)
  return {
    title: 'Terhal',
    // title: props.params.locale,
    // title: t('meta_title'),
  };
}

const Dashboard = () => (
  <div className="[&_p]:my-6">
    test
  </div>
);

export default Dashboard;
