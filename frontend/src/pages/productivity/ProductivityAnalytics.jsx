
import { useState, useMemo } from "react";

import {
  ChartNoAxesCombined,
} from "lucide-react";

import useProductivity from "../../hooks/useProductivity";

import Select from "../../components/ui/Select";

import AnalyticsStats from "../../components/productivity/AnalyticsStats";

import ProductivityScore from "../../components/productivity/ProductivityScore";

import StudyActivityChart from "../../components/productivity/StudyActivityChart";

import StudyHeatmap from "../../components/productivity/StudyHeatmap";

import AnalyticsDistribution from "../../components/productivity/AnalyticsDistribution";

import PerformanceBreakdown from "../../components/productivity/PerformanceBreakdown";

import ProductivityInsights from "../../components/productivity/ProductivityInsights";

import {
  analyticsPeriods,
} from "../../constants/productivityAnalyticsOptions";

import {
  getProductivityAnalytics,
  generateProductivityInsights,
} from "../../utils/productivityAnalyticsUtils";

function ProductivityAnalytics() {
  const { data } = useProductivity();

  const [period, setPeriod] = useState("7");

  const analytics = useMemo(
    () => getProductivityAnalytics(
      data || {},
      Number(period)
    ),
    [data, period]
  );

  const insights = useMemo(
    () => generateProductivityInsights(analytics),
    [analytics]
  );

  return (
    <div className="space-y-6 min-w-0">

      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h2 className="text-xl font-bold">
            Productivity Analytics
          </h2>

          <p className="text-sm text-text-secondary mt-1">
            Understand your habits and improve your performance.
          </p>

        </div>

        <div className="w-44">

          <Select
            label="Time Period"
            options={analyticsPeriods}
            value={period}
            onChange={(event) =>
              setPeriod(event.target.value)
            }
          />

        </div>

      </div>

      {/* BANNER */}

      <div className="rounded-xl bg-gradient-to-r from-sidebar via-blue-900 to-primary p-6 text-white">

        <div className="flex items-start gap-4">

          <div className="p-3 rounded-xl bg-white/15">

            <ChartNoAxesCombined size={28} />

          </div>

          <div>

            <h3 className="text-xl font-bold text-white">
              Turn your progress into insights.
            </h3>

            <p className="text-sm text-blue-100 mt-2">
              Track your study habits, measure your
              achievements and identify opportunities
              for improvement.
            </p>

          </div>

        </div>

      </div>

      {/* STATISTICS */}

      <AnalyticsStats analytics={analytics} />

      {/* STUDY ACTIVITY AND SCORE */}

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-5">

        <StudyActivityChart analytics={analytics} />

        <ProductivityScore analytics={analytics} />

      </div>

      {/* STUDY HEATMAP */}

      <StudyHeatmap heatmap={analytics.heatmap} />

      {/* DISTRIBUTION AND PERFORMANCE */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <AnalyticsDistribution
          distribution={analytics.distribution}
        />

        <PerformanceBreakdown
          analytics={analytics}
        />

      </div>

      {/* PERSONALIZED INSIGHTS */}

      <ProductivityInsights insights={insights} />

    </div>
  );
}

export default ProductivityAnalytics;
