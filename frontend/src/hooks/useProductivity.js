import { useContext } from "react";

import {
  ProductivityContext,
} from "../context/ProductivityContext";

function useProductivity() {
  const context = useContext(ProductivityContext);

  if (!context) {
    throw new Error(
      "useProductivity must be used within ProductivityProvider"
    );
  }

  return context;
}

export default useProductivity;