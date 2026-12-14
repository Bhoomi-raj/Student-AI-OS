
import { Layers, Pencil } from "lucide-react";

import Card from "../ui/Card";
import SectionHeader from "../ui/SectionHeader";
import ProgressBar from "../ui/ProgressBar";
import EmptyState from "../ui/EmptyState";

function DSATopicMastery({
  topics = [],
  onEdit,
  saving = false,
}) {
  return (
    <Card>

      <SectionHeader
        title="Topic Mastery"
        subtitle="Track your understanding of DSA concepts"
        icon={Layers}
      />

      {!topics.length ? (
        <EmptyState
          title="No topics tracked"
          description="Log a problem to start tracking topics."
        />
      ) : (
        <div className="space-y-5 mt-5">

          {topics.map((topic) => (
            <div key={topic.id}>

              <div className="flex items-center justify-between gap-3 mb-2">

                <span className="text-sm font-medium">
                  {topic.name}
                </span>

                <div className="flex items-center gap-3">

                  <span className="text-sm font-semibold">
                    {topic.progress}%
                  </span>

                  <button
                    type="button"
                    disabled={saving}
                    aria-label={`Edit ${topic.name} mastery`}
                    onClick={() => onEdit(topic)}
                    className="text-text-secondary hover:text-primary"
                  >
                    <Pencil size={15} />
                  </button>

                </div>

              </div>

              <ProgressBar
                value={topic.progress}
                variant={
                  topic.progress >= 80
                    ? "success"
                    : topic.progress >= 50
                    ? "primary"
                    : "warning"
                }
              />

              <p className="text-xs text-text-muted mt-1">
                {topic.solved} of {topic.total} logged problems solved
              </p>

            </div>
          ))}

        </div>
      )}

    </Card>
  );
}

export default DSATopicMastery;
