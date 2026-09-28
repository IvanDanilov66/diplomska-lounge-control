import { useEffect, useState } from 'react';

type Subscribe<T> = (
  onData: (items: T[]) => void,
  onError: (error: Error) => void,
) => () => void;

export function useLiveCollection<T>(subscribe: Subscribe<T>) {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return subscribe(
      (items) => {
        setData(items);
        setError(null);
        setIsLoading(false);
      },
      (err) => {
        console.error(err);
        setError(
          'Could not load data. Check the internet connection and your permissions.',
        );
        setIsLoading(false);
      },
    );
  }, [subscribe]);

  return { data, isLoading, error };
}
