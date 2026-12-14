import { useContext } from "react";
import { LayoutContext } from "../context/LayoutContext";

function useLayout() {
  const context = useContext(LayoutContext);

  if (!context) {
    throw new Error(
      "useLayout must be used inside LayoutProvider"
    );
  }

  return context;
}

export default useLayout;