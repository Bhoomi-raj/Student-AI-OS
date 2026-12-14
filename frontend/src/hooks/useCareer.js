import { useContext } from "react";

import {
  CareerContext,
} from "../context/CareerContext";

function useCareer() {
  const context = useContext(CareerContext);

  if (!context) {
    throw new Error(
      "useCareer must be used within CareerProvider"
    );
  }

  return context;
}

export default useCareer;