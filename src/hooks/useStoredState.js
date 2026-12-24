import { useCallback, useEffect, useRef, useState } from 'react';
import { read, storageKey, write } from '../utils/storage';

// useState backed by localStorage and kept in step across tabs.
export default function useStoredState(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback));

  const current = useRef(value);
  current.current = value;

  // Computed outside setState so StrictMode cannot apply an update twice.
  const update = useCallback((next) => {
    // Re-read so another tab's changes are not overwritten.
    const result = typeof next === 'function' ? next(read(key, current.current)) : next;
    current.current = result;
    write(key, result);
    setValue(result);
  }, [key]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === storageKey(key) || event.key === null) setValue(read(key, fallback));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // `fallback` is a constant default supplied by the caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [value, update];
}
