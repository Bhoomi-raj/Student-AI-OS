
import {
  ClipboardList,
  CalendarCheck,
  TrendingUp,
  Sparkles,
  BriefcaseBusiness,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import Badge from "../ui/Badge";

const insightTypes = {
  exam: {
    icon: ClipboardList,
    background: "bg-red-50",
    border: "border-red-100",
    iconStyle: "bg-red-100 text-red-600",
    actionStyle: "text-red-700",
  },

  attendance: {
    icon: CalendarCheck,
    background: "bg-emerald-50",
    border: "border-emerald-100",
    iconStyle: "bg-emerald-100 text-emerald-600",
    actionStyle: "text-emerald-700",
  },

  productivity: {
    icon: TrendingUp,
    background: "bg-blue-50",
    border: "border-blue-100",
    iconStyle: "bg-blue-100 text-blue-600",
    actionStyle: "text-blue-700",
  },

  career: {
    icon: BriefcaseBusiness,
    background: "bg-violet-50",
    border: "border-violet-100",
    iconStyle: "bg-violet-100 text-violet-600",
    actionStyle: "text-violet-700",
  },

  general: {
    icon: Sparkles,
    background: "bg-slate-50",
    border: "border-slate-200",
    iconStyle: "bg-slate-100 text-slate-600",
    actionStyle: "text-slate-700",
  },
};

const priorityVariants = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "success",
};

function InsightCard({ insight }) {
  const config =
    insightTypes[insight.type] ||
    insightTypes.general;

  const Icon = config.icon;

  return (
    <article
      className={`rounded-xl border p-4
        ${config.background}
        ${config.border}`}
    >

      <div className="flex items-start gap-3">

        {/* Insight Icon */}

        <div
          className={`w-10 h-10 shrink-0 rounded-lg
            flex items-center justify-center
            ${config.iconStyle}`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>

        {/* Insight Content */}

        <div className="flex-1 min-w-0">

          <div className="flex flex-wrap items-center justify-between gap-2">

            <h3 className="text-sm font-semibold text-text-primary">
              {insight.title}
            </h3>

            {["critical", "high"].includes(
  insight.priority
) && (
  <Badge
    variant={priorityVariants[insight.priority]}
  >
    {insight.priority === "critical"
      ? "Critical"
      : "Important"}
  </Badge>
)}

          </div>

          <p className="text-xs text-text-secondary leading-relaxed mt-2">
            {insight.description}
          </p>

          {insight.actionLabel && insight.actionPath && (
            <Link
              to={insight.actionPath}
              className={`inline-flex items-center gap-1
                text-xs font-semibold mt-3
                hover:underline ${config.actionStyle}`}
            >

              {insight.actionLabel}

              <ArrowRight size={13} />

            </Link>
          )}

        </div>

      </div>

    </article>
  );
}

export default InsightCard;
