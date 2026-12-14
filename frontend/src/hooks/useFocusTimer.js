import { useContext } from "react";

import {
  FocusTimerContext,
} from "../context/FocusTimerContext";

function useFocusTimer() {
  const context = useContext(FocusTimerContext);

  if (!context) {
    throw new Error(
      "useFocusTimer must be used within FocusTimerProvider"
    );
  }

  return context;
}

export default useFocusTimer;