
import { useState } from "react";
import { CalendarDays } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";

import {
  heatmapColors,
} from "../../constants/productivityAnalyticsOptions";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function StudyHeatmap({ heatmap = [] }) {
  const [selectedDate, setSelectedDate] =
    useState(null);

  const selected =
    heatmap.find(
      (day) => day.date === selectedDate
    ) || heatmap[heatmap.length - 1];

  const weeks = [];

  for (let i = 0; i < heatmap.length; i += 7) {
    weeks.push(heatmap.slice(i, i + 7));
  }

  return (
    <Card>

      <SectionHeader
        title="Study Consistency"
        subtitle="Your study activity over the last 13 weeks"
        icon={CalendarDays}
      />

      <div className="overflow-x-auto mt-5">

        <div className="flex gap-1.5 min-w-max">

          {weeks.map((week, index) => (

            <div
              key={index}
              className="flex flex-col gap-1.5"
            >

              {week.map((day) => (

                <button
                  key={day.date}
                  type="button"
                  title={`${day.date}: ${formatStudyDuration(day.minutes)}`}
                  aria-label={`${day.date}: ${day.minutes} minutes`}
                  onClick={() =>
                    setSelectedDate(day.date)
                  }
                  style={{
                    backgroundColor:
                      heatmapColors[day.level],
                  }}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-sm ${
                    selected?.date === day.date
                      ? "ring-2 ring-primary ring-offset-1"
                      : ""
                  }`}
                />

              ))}

            </div>

          ))}

        </div>

      </div>

      <div className="flex items-center justify-end gap-1.5 mt-4">

        <span className="text-xs text-text-muted">
          Less
        </span>

        {heatmapColors.map((color) => (
          <div
            key={color}
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: color }}
          />
        ))}

        <span className="text-xs text-text-muted">
          More
        </span>

      </div>

      {selected && (
        <div className="mt-4 bg-background rounded-lg p-3">

          <p className="text-xs text-text-secondary">
            {selected.date}
          </p>

          <p className="font-semibold mt-1">
            {formatStudyDuration(selected.minutes)}
          </p>

          <p className="text-xs text-text-muted">
            {selected.sessions} study session(s)
          </p>

        </div>
      )}

    </Card>
  );
}

export default StudyHeatmap;
