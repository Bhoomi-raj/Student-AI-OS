
import { createContext, useState } from "react";

export const LayoutContext = createContext(null);

export function LayoutProvider({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleSidebar() {
    setCollapsed((previous) => !previous);
  }

  function openMobileSidebar() {
    setMobileOpen(true);
  }

  function closeMobileSidebar() {
    setMobileOpen(false);
  }

  return (
    <LayoutContext.Provider
      value={{
        collapsed,
        mobileOpen,
        toggleSidebar,
        openMobileSidebar,
        closeMobileSidebar,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
}
