import { Link } from "react-router-dom";
import { Timer, Play } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

import useFocusTimer from "../../hooks/useFocusTimer";

import {
  formatTimer,
} from "../../utils/focusUtils";

import {
  modeLabels,
} from "../../constants/focusOptions";

function FocusPreview() {
  const {
    remaining,
    status,
    mode,
  } = useFocusTimer();

  return (
    <Card>

      <SectionHeader
        title="Focus Timer"
        subtitle="Work without distractions"
        icon={Timer}
      />

      <div className="flex flex-col items-center py-6">

        <div className="w-40 h-40 rounded-full border-8 border-primary flex flex-col items-center justify-center">

          <p className="text-3xl font-bold tabular-nums">

            {formatTimer(remaining)}

          </p>

          <p className="text-xs text-text-secondary mt-2">

            {modeLabels[mode]}

          </p>

          <p className="text-xs capitalize text-primary mt-1">

            {status}

          </p>

        </div>

        <Link
          to="/productivity/focus"
          className="mt-5 flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-lg text-sm font-medium"
        >

          <Play size={16} />

          Open Focus Timer

        </Link>

      </div>

    </Card>
  );
}

export default FocusPreview;