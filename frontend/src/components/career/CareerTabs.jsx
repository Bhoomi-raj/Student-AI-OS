import { NavLink } from "react-router-dom";

import {
  careerNavigation,
} from "../../constants/careerNavigation";

function CareerTabs() {
  return (
    <div className="overflow-x-auto border-b border-border">

      <nav className="flex gap-2 min-w-max">

        {careerNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/career"}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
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

      </nav>

    </div>
  );
}

export default CareerTabs;