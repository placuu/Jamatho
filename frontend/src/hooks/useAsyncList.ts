import { useEffect, useState } from 'react';

export const useAsyncList = <T,>(load: () => Promise<T[]>, fallbackError: string) => {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    load()
      .then((items) => {
        if (!isMounted) return;
        setData(items);
        setError(null);
      })
      .catch((err) => {
        if (isMounted) setError(err instanceof Error ? err.message : fallbackError);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, setData, isLoading, error };
};