import { Target } from "lucide-react";

import {
  formatStudyDuration,
} from "../../utils/productivityUtils";

function ProductivityBanner({
  todayMinutes,
  dailyGoal,
}) {
  const progress = dailyGoal > 0
    ? Math.min(100, todayMinutes / dailyGoal * 100)
    : 0;

  return (
    <div className="rounded-xl p-6 text-white bg-linear-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB]">

      <div className="flex justify-between items-center gap-4">

        <div>
          <h2 className="text-2xl font-bold">
            Make today count.
          </h2>

          <p className="text-sm text-blue-100 mt-2">
            Small steps every day lead to extraordinary results.
          </p>
        </div>

        <Target
          size={72}
          className="text-blue-300 hidden sm:block"
        />

      </div>

      <div className="mt-6 max-w-xl">

        <div className="flex justify-between text-sm mb-2">

          <span>Daily study goal</span>

          <span>{Math.round(progress)}%</span>

        </div>

        <p className="text-xl font-semibold mb-3">
          {formatStudyDuration(todayMinutes)}
          {" / "}
          {formatStudyDuration(dailyGoal)}
        </p>

        <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">

          <div
            className="h-full bg-blue-300 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />

        </div>

      </div>

    </div>
  );
}

export default ProductivityBanner;