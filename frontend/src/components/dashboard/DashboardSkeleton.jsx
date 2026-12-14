
import Card from "../ui/Card";
import Skeleton from "../ui/Skeleton";

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      aria-busy="true"
      className="space-y-6"
    >

      {/* Welcome Banner Skeleton */}

      <div className="bg-slate-200 rounded-2xl p-6
        h-52 animate-pulse motion-reduce:animate-none">

        <Skeleton className="h-4 w-32 bg-slate-300" />

        <Skeleton className="h-8 w-3/4 max-w-80 mt-5 bg-slate-300" />

        <Skeleton className="h-4 w-full max-w-96 mt-3 bg-slate-300" />

        <Skeleton className="h-10 w-36 mt-6 bg-slate-300" />

      </div>

      {/* Statistics Skeleton */}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">

        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>

            <Skeleton className="w-11 h-11" />

            <Skeleton className="h-4 w-3/4 mt-4" />

            <Skeleton className="h-8 w-16 mt-3" />

            <Skeleton className="h-3 w-2/3 mt-3" />

          </Card>
        ))}

      </div>

      {/* Academic and Productivity Skeletons */}

      {Array.from({ length: 2 }).map((_, row) => (
        <div
          key={row}
          className="grid grid-cols-1 xl:grid-cols-5 gap-6"
        >

          {[3, 2].map((span) => (
            <Card
              key={span}
              className={
                span === 3
                  ? "xl:col-span-3"
                  : "xl:col-span-2"
              }
            >

              <Skeleton className="h-5 w-40 mb-5" />

              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-16 w-full mb-3"
                />
              ))}

            </Card>
          ))}

        </div>
      ))}

    </div>
  );
}

export default DashboardSkeleton;
