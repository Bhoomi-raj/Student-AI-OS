
import ApplicationCard from "./ApplicationCard";

import {
  applicationStatuses,
  applicationStatusColors,
} from "../../constants/applicationOptions";

function ApplicationKanban({
  applications = [],
  ...actions
}) {
  return (
    <div className="overflow-x-auto pb-4">

      <div className="flex gap-4 items-start min-w-max">

        {applicationStatuses.map((status) => {
          const items = applications.filter(
            (item) => item.status === status.value
          );

          return (
            <section
              key={status.value}
              className="w-80 bg-background border border-border rounded-xl p-3 shrink-0"
            >

              <div className="flex items-center gap-2 mb-4">

                <span
                  className="w-3 h-3 rounded-full"
                  style={{
                    backgroundColor:
                      applicationStatusColors[status.value],
                  }}
                />

                <h3 className="font-semibold">
                  {status.label}
                </h3>

                <span className="ml-auto text-xs bg-surface border border-border px-2 py-1 rounded-md">
                  {items.length}
                </span>

              </div>

              <div className="space-y-3">

                {items.length ? (
                  items.map((application) => (
                    <ApplicationCard
                      key={application.id}
                      application={application}
                      {...actions}
                    />
                  ))
                ) : (
                  <div className="border border-dashed border-border rounded-lg p-5 text-center text-xs text-text-muted">
                    No applications
                  </div>
                )}

              </div>

            </section>
          );
        })}

      </div>

    </div>
  );
}

export default ApplicationKanban;
