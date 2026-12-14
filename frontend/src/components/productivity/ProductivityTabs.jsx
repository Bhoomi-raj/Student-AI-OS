import { NavLink } from "react-router-dom";

import {
  productivityNavigation,
} from "../../constants/productivityNavigation";

function ProductivityTabs() {
  return (
    <div className="bg-surface border border-border rounded-xl overflow-x-auto">

      <nav
        aria-label="Productivity navigation"
        className="flex min-w-max px-3"
      >

        {productivityNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/productivity"}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "text-primary border-primary"
                    : "text-text-secondary border-transparent hover:text-primary"
                }`
              }
            >
              <Icon size={18} />

              {item.label}

            </NavLink>
          );
        })}

      </nav>

    </div>
  );
}

export default ProductivityTabs;