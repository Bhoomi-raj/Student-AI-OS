import { BrowserRouter } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { LayoutProvider } from "./context/LayoutContext";

import {
  FocusTimerProvider,
} from "./context/FocusTimerContext";

import { AIProvider } from "./context/AIContext";

import useAuth from "./hooks/useAuth";

import AppRoutes from "./routes/AppRoutes";

function Application() {
  const { user } = useAuth();

  if (!user) {
    return <AppRoutes />;
  }

  return (
    <LayoutProvider key={user.id}>
      <FocusTimerProvider>
        <AIProvider>
          <AppRoutes />
        </AIProvider>
      </FocusTimerProvider>
    </LayoutProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Application />
      </AuthProvider>
    </BrowserRouter>
  );
}