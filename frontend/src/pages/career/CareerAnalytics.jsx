
import { useMemo } from "react";

import useCareer from "../../hooks/useCareer";

import CareerAnalyticsStats from "../../components/career/CareerAnalyticsStats";
import CareerReadiness from "../../components/career/CareerReadiness";
import SkillAnalytics from "../../components/career/SkillAnalytics";
import DSAAnalytics from "../../components/career/DSAAnalytics";
import ApplicationAnalytics from "../../components/career/ApplicationAnalytics";
import PortfolioAnalytics from "../../components/career/PortfolioAnalytics";
import InterviewAnalytics from "../../components/career/InterviewAnalytics";
import RoadmapAnalytics from "../../components/career/RoadmapAnalytics";
import CareerRecommendations from "../../components/career/CareerRecommendations";

import {
  getCareerAnalytics,
  generateCareerRecommendations,
} from "../../utils/careerAnalyticsUtils";

function CareerAnalytics() {
  const { data } = useCareer();

  const analytics = useMemo(
    () => getCareerAnalytics(data || {}),
    [data]
  );

  const recommendations = useMemo(
    () => generateCareerRecommendations(analytics),
    [analytics]
  );

  return (
    <div className="space-y-6 min-w-0">

      {/* PAGE HEADER */}

      <div>

        <h2 className="text-xl font-bold">
          Career Analytics
        </h2>

        <p className="text-sm text-text-secondary mt-1">
          Analyze your career preparation, identify weaknesses
          and discover your next steps.
        </p>

      </div>

      {/* KEY STATISTICS */}

      <CareerAnalyticsStats
        analytics={analytics}
      />

      {/* READINESS SCORE */}

      <CareerReadiness
        readiness={analytics.readiness}
        targetRole={analytics.settings.targetRole}
      />

      {/* SKILLS AND DSA */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">

        <SkillAnalytics
          statistics={analytics.skills}
        />

        <DSAAnalytics
          statistics={analytics.dsa}
        />

      </div>

      {/* APPLICATIONS AND PROJECTS */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">

        <ApplicationAnalytics
          statistics={analytics.applications}
        />

        <PortfolioAnalytics
          statistics={analytics.projects}
          target={analytics.settings.targetProjects ?? 5}
        />

      </div>

      {/* INTERVIEWS, RESUME AND ROADMAP */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">

        <InterviewAnalytics
          interviews={analytics.interviews}
          resume={analytics.resume}
        />

        <RoadmapAnalytics
          statistics={analytics.roadmap}
        />

      </div>

      {/* PERSONALIZED RECOMMENDATIONS */}

      <CareerRecommendations
        recommendations={recommendations}
      />

    </div>
  );
}

export default CareerAnalytics;
