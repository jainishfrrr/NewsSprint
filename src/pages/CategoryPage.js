import { useEffect } from 'react';
import { categoryLabel, countryName } from '../constants';
import { useApp } from '../context/AppContext';
import useNews from '../hooks/useNews';
import NewsFeed from '../components/NewsFeed';
import SectionHeading from '../components/SectionHeading';

export default function CategoryPage({ category }) {
  const { country } = useApp();
  const feed = useNews('headlines', { category, country }, { refreshMs: 17 * 60 * 1000 });
  const label = categoryLabel(category);

  useEffect(() => { document.title = `${label} news · NewsSprint`; }, [label]);

  return (
    <>
      <SectionHeading level={1} title={`${label} News`}>Top headlines · {countryName(country)}</SectionHeading>
      <NewsFeed feed={feed} />
    </>
  );
}
