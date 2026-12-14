
import { useMemo } from "react";

import useCareer from "../../hooks/useCareer";

import {
  getCareerStatistics,
  generateCareerInsights,
} from "../../utils/careerUtils";

import CareerBanner from "../../components/career/CareerBanner";
import CareerStats from "../../components/career/CareerStats";
import SkillOverview from "../../components/career/SkillOverview";
import DSAOverview from "../../components/career/DSAOverview";
import ApplicationOverview from "../../components/career/ApplicationOverview";
import ProjectOverview from "../../components/career/ProjectOverview";
import CareerInsights from "../../components/career/CareerInsights";

function CareerOverview() {
  const { data } = useCareer();

  const statistics = useMemo(
    () => getCareerStatistics(data),
    [data]
  );

  const insights = useMemo(
    () => generateCareerInsights(data),
    [data]
  );

  return (
    <div className="space-y-6 min-w-0">

      <CareerBanner
        settings={data.settings}
        readiness={statistics.readiness}
      />

      <CareerStats
        statistics={statistics}
        settings={data.settings}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <SkillOverview skills={data.skills} />

        <DSAOverview
          statistics={statistics.dsa}
          target={data.settings.targetDSAProblems}
        />

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        <ProjectOverview
          projects={data.projects}
        />

        <ApplicationOverview
          statistics={statistics.applications}
        />

      </div>

      <CareerInsights insights={insights} />

    </div>
  );
}

export default CareerOverview;
