export const focusModes = [
  {
    label: "Focus",
    value: "focus",
  },
  {
    label: "Short Break",
    value: "short_break",
  },
  {
    label: "Long Break",
    value: "long_break",
  },
];

export const defaultFocusSettings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsBeforeLongBreak: 4,
};

export const modeDurationKeys = {
  focus: "focusDuration",
  short_break: "shortBreakDuration",
  long_break: "longBreakDuration",
};

export const modeLabels = {
  focus: "Focus Session",
  short_break: "Short Break",
  long_break: "Long Break",
};