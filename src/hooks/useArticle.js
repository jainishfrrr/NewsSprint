import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getArticle } from '../services/newsApi';
import { read } from '../utils/storage';

// Finds an article from navigation state, saved data, then the server.
export default function useArticle() {
  const { id } = useParams();
  const { state } = useLocation();
  const { bookmarks } = useApp();
  const local = (state?.article?.id === id && state.article)
    || bookmarks.find((a) => a.id === id)
    || read('recent', []).find((a) => a.id === id);
  const [remote, setRemote] = useState({});
  const needed = !local;

  useEffect(() => {
    if (!needed) return undefined;
    let active = true;
    getArticle(id)
      .then((d) => active && setRemote({ id, article: d.article }))
      .catch((error) => active && setRemote({ id, error }));
    return () => { active = false; };
  }, [id, needed]);

  const article = local || (remote.id === id ? remote.article : undefined);
  const error = !article && remote.id === id ? remote.error : undefined;
  return { article, error, loading: !article && !error };
}
