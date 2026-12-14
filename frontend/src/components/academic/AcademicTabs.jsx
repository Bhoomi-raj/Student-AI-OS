
import { NavLink } from "react-router-dom";

import {
  academicNavigation,
} from "../../constants/academicNavigation";

function AcademicTabs() {
  return (
    <nav
      aria-label="Academic navigation"
      className="bg-surface border border-border
        rounded-xl overflow-x-auto"
    >

      <div className="flex items-center min-w-max px-3">

        {academicNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/academics"}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-4
                text-sm font-medium whitespace-nowrap
                border-b-2 transition-colors
                ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-text-secondary hover:text-primary"
                }`
              }
            >

              <Icon size={16} />

              {item.label}

            </NavLink>
          );
        })}

      </div>

    </nav>
  );
}

export default AcademicTabs;
