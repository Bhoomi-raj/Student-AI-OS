
import {
  Search,
  LayoutGrid,
  List,
} from "lucide-react";

import Card from "../ui/Card";

import {
  subjectTypes,
} from "../../constants/subjectOptions";

function SubjectFilters({
  search,
  setSearch,
  type,
  setType,
  view,
  setView,
}) {
  return (
    <Card>

      <div className="flex flex-wrap items-center gap-3">

        <div className="relative flex-1 min-w-[180px]">

          <Search
            size={18}
            className="absolute left-3 top-1/2
              -translate-y-1/2 text-text-muted"
          />

          <input
            aria-label="Search subjects"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search subjects..."
            className="w-full border border-border
              rounded-lg pl-10 pr-3 py-2.5
              text-sm outline-none focus:border-primary"
          />

        </div>

        <select
          aria-label="Filter subject type"
          value={type}
          onChange={(event) => setType(event.target.value)}
          className="border border-border bg-surface
            rounded-lg px-3 py-2.5 text-sm"
        >

          <option value="all">All Types</option>

          {subjectTypes.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}

        </select>

        <div className="flex items-center
          border border-border rounded-lg p-1">

          {[
            { value: "grid", icon: LayoutGrid },
            { value: "table", icon: List },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.value}
                type="button"
                aria-label={`${item.value} view`}
                aria-pressed={view === item.value}
                onClick={() => setView(item.value)}
                className={`p-2 rounded-md
                  ${
                    view === item.value
                      ? "bg-primary-light text-primary"
                      : "text-text-secondary"
                  }`}
              >
                <Icon size={18} />
              </button>
            );
          })}

        </div>

      </div>

    </Card>
  );
}

export default SubjectFilters;
