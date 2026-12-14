
import { FolderGit2 } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import Badge from "../ui/Badge";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

function ProjectOverview({ projects = [] }) {
  const sortedProjects = [...projects].sort(
    (a, b) =>
      Number(b.status === "in_progress") -
      Number(a.status === "in_progress")
  );

  return (
    <Card>

      <SectionHeader
        title="Project Portfolio"
        subtitle="Track your development projects"
        icon={FolderGit2}
        actionLabel="View all"
        actionPath="/career/projects"
      />

      {!projects.length ? (
        <EmptyState
          icon={FolderGit2}
          title="No projects yet"
          description="Add projects to build your portfolio."
        />
      ) : (
        <div className="space-y-4 mt-4">

          {sortedProjects.slice(0, 3).map((project) => (
            <div
              key={project.id}
              className="border border-border rounded-xl p-4"
            >

              <div className="flex flex-wrap justify-between items-center gap-2">

                <h4 className="font-semibold text-sm">
                  {project.title}
                </h4>

                <Badge
                  variant={
                    project.status === "completed"
                      ? "success"
                      : "primary"
                  }
                >
                  {project.status.replaceAll("_", " ")}
                </Badge>

              </div>

              <p className="text-xs text-text-secondary mt-2">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2 my-3">

                {(project.technologies || []).map((technology) => (
                  <Badge
                    key={technology}
                    variant="neutral"
                  >
                    {technology}
                  </Badge>
                ))}

              </div>

              <ProgressBar
                value={project.progress}
                variant={
                  project.status === "completed"
                    ? "success"
                    : "primary"
                }
                showLabel
              />

            </div>
          ))}

        </div>
      )}

    </Card>
  );
}

export default ProjectOverview;
