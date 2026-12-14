
import {
  CalendarDays,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Button from "../ui/Button";

import {
  getGreeting,
  getFormattedDate,
  formatTime,
} from "../../utils/dateUtils";

function WelcomeBanner({ student, timetable = [] }) {
  const navigate = useNavigate();

  const nextClass = timetable.find(
    (item) => item.status === "upcoming"
  );

  return (
    <section
      className="relative overflow-hidden rounded-2xl
      bg-linear-to-r from-[#0F172A] via-[#1E3A8A]
      to-primary text-white p-7 lg:p-8"
    >

      {/* Decorative Background */}

      <div
        aria-hidden="true"
        className="absolute -top-24 -right-20
        w-80 h-80 rounded-full bg-white/5"
      />

      <div
        aria-hidden="true"
        className="absolute -bottom-32 right-20
        w-72 h-72 rounded-full bg-white/5"
      />

      {/* Main Content */}

      <div className="relative z-10 max-w-2xl">

        <div className="flex items-center gap-2 text-blue-200 text-xs font-medium mb-4">

          <CalendarDays size={15} />

          <span>{getFormattedDate()}</span>

        </div>

        <h1 className="text-2xl lg:text-3xl font-bold">
          {getGreeting()}, {student.name.split(" ")[0]}!
        </h1>

        <p className="text-sm text-blue-100 mt-3 leading-relaxed">
          Stay organized, study smarter and take another
          step towards your goals.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-6">

          {nextClass && (
            <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-lg px-4 py-2.5">

              <Clock size={16} className="text-blue-200" />

              <span className="text-xs font-medium">
                Next class: {nextClass.subject} ·{" "}
                {formatTime(nextClass.startTime)}
              </span>

            </div>
          )}

          <Button
            variant="white"
            size="md"
            onClick={() => navigate("/productivity")}
          >
            Plan my day
            <ArrowRight size={16} />
          </Button>

        </div>

      </div>

      {/* Decorative Illustration */}

      <div
        aria-hidden="true"
        className="absolute right-10 top-1/2
        -translate-y-1/2 hidden xl:flex
        items-center justify-center w-44 h-44"
      >

        <div className="absolute inset-0 rounded-full border border-blue-300/30 rotate-45 scale-y-50" />

        <div className="absolute inset-0 rounded-full border border-blue-300/30 -rotate-45 scale-y-50" />

        <div className="absolute inset-5 rounded-full border border-blue-200/20" />

        <div className="absolute top-8 right-5 w-3 h-3 bg-blue-300 rounded-full" />

        <div className="absolute bottom-8 left-4 w-2 h-2 bg-white rounded-full" />

        <Sparkles
          size={70}
          strokeWidth={1.3}
          className="text-blue-100"
        />

      </div>

    </section>
  );
}

export default WelcomeBanner;
