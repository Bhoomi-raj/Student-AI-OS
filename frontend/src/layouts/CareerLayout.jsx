
import { Outlet } from "react-router-dom";

import { CareerProvider } from "../context/CareerContext";
import useCareer from "../hooks/useCareer";

import CareerHeader from "../components/career/CareerHeader";
import CareerTabs from "../components/career/CareerTabs";

import Skeleton from "../components/ui/Skeleton";
import ErrorState from "../components/ui/ErrorState";

function CareerContent() {
  const { data, loading, error, retry } = useCareer();

  return (
    <div className="space-y-6 min-w-0">
      <CareerHeader />

      <CareerTabs />

      {loading ? (
        <div className="space-y-5">
          <Skeleton className="h-44 rounded-xl" />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-32 rounded-xl"
              />
            ))}
          </div>

          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : error || !data ? (
        <ErrorState
          message={error || "Career data is unavailable"}
          onRetry={retry}
        />
      ) : (
        <Outlet />
      )}
    </div>
  );
}

function CareerLayout() {
  return (
    <CareerProvider>
      <CareerContent />
    </CareerProvider>
  );
}

export default CareerLayout;
