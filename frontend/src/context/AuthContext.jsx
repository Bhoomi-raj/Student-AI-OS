import {
  createContext,
  useState,
  useEffect,
  useRef,
} from "react";

import {
  hasStoredToken,
  getCurrentUser,
  loginUser,
  registerUser,
  logoutUser,
  updateUserProfile,
} from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [initializing, setInitializing] =
    useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lock = useRef(false);
  const sessionVersion = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function initializeAuth() {
      try {
        if (!hasStoredToken()) return;

        const currentUser = await getCurrentUser();

        if (!cancelled && hasStoredToken()) {
          setUser(currentUser);
        }

      } catch (requestError) {
        if (!cancelled) {
          setUser(null);
          setError(requestError.message);
        }

      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    }

    function handleExpiredSession() {
      sessionVersion.current += 1;

      setUser(null);
      setError("Your session has expired. Please sign in again.");
    }

    window.addEventListener(
      "auth:expired",
      handleExpiredSession
    );

    initializeAuth();

    return () => {
      cancelled = true;

      window.removeEventListener(
        "auth:expired",
        handleExpiredSession
      );
    };
  }, []);

  async function execute(operation) {
    if (lock.current) return false;

    lock.current = true;

    const version = sessionVersion.current;

    setLoading(true);
    setError("");

    try {
      const result = await operation();

      if (version !== sessionVersion.current) {
        return false;
      }

      setUser(result ?? null);

      return true;

    } catch (requestError) {
      if (version === sessionVersion.current) {
        setError(
          requestError.message ||
          "Something went wrong."
        );
      }

      return false;

    } finally {
      lock.current = false;
      setLoading(false);
    }
  }

  function login(credentials) {
    return execute(() => loginUser(credentials));
  }

  function register(credentials) {
    return execute(() => registerUser(credentials));
  }

  function updateProfile(updates) {
    return execute(() => updateUserProfile(updates));
  }

  function logout() {
    return execute(async () => {
      await logoutUser();

      return null;
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        loading,
        error,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        clearError: () => setError(""),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;