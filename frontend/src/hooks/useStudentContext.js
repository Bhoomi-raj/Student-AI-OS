
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  getStudentContext,
} from "../services/studentContextService";

import {
  defaultContextSettings,
} from "../constants/contextOptions";

export default function useStudentContext() {
  const [settings, setSettings] = useState(
    () => ({
      ...defaultContextSettings,
    })
  );

  const [context, setContext] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const requestVersion = useRef(0);

  // REFRESH STUDENT CONTEXT

  const refreshContext = useCallback(
    async () => {
      const version =
        ++requestVersion.current;

      if (!settings.enabled) {
        setContext(null);

        setLoading(false);

        setError("");

        return null;
      }

      setLoading(true);

      setError("");

      try {
        const result =
          await getStudentContext(settings);

        if (
          version !== requestVersion.current
        ) {
          return null;
        }

        setContext(result);

        return result;

      } catch (requestError) {
        if (
          version === requestVersion.current
        ) {
          setContext(null);

          setError(
            requestError.message ||
            "Unable to load student context."
          );
        }

        return null;

      } finally {
        if (
          version === requestVersion.current
        ) {
          setLoading(false);
        }
      }
    },
    [settings]
  );

  // LOAD CONTEXT ON SETTINGS CHANGE

  useEffect(() => {
    refreshContext();

    return () => {
      requestVersion.current += 1;
    };
  }, [refreshContext]);

  // ENABLE / DISABLE STUDENT CONTEXT

  function toggleContext() {
    setSettings((previous) => ({
      ...previous,

      enabled: !previous.enabled,
    }));
  }

  // ENABLE / DISABLE CATEGORY

  function toggleCategory(category) {
    const validCategories = [
      "academic",
      "productivity",
      "career",
    ];

    if (!validCategories.includes(category)) {
      return;
    }

    setSettings((previous) => ({
      ...previous,

      [category]: !previous[category],
    }));
  }

  return {
    context,

    settings,

    loading,

    error,

    refreshContext,

    toggleContext,

    toggleCategory,
  };
}
