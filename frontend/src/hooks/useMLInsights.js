import {
  useState,
  useEffect,
} from "react";

import useAuth from "./useAuth";

import {
  getMLInsights,
} from "../services/mlService";

export default function useMLInsights() {
  const { user } = useAuth();

  const userId = user?.id;

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setData(null);
    setError("");

    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    async function load() {
      try {
        const result = await getMLInsights();

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [userId, version]);

  return {
    data,
    loading,
    error,

    refresh: () =>
      setVersion((previous) => previous + 1),
  };
}