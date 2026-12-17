
import { NavLink } from "react-router-dom";


import {
  navigationItems,
  settingsItem,
} from "../../constants/navigation";

import { student } from "../../data/mock/student";
import useLayout from "../../hooks/useLayout";

function Sidebar({ mobile = false }) {
  const {
    collapsed,
    closeMobileSidebar,
  } = useLayout();

  const compact = !mobile && collapsed;

  const semesterProgress =
    (student.currentWeek / student.totalWeeks) * 100;

  function renderNavItem(item) {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.path === "/"}
        onClick={mobile ? closeMobileSidebar : undefined}
        title={item.label}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-lg
          px-3 py-3 transition-colors
          ${
            isActive
              ? "bg-sidebar-active text-white"
              : "text-sidebar-text hover:bg-sidebar-hover"
          }
          ${compact ? "justify-center" : "md:max-lg:justify-center"}
          ${mobile ? "md:max-lg:justify-start" : ""}`
        }
      >
        <Icon size={20} className="shrink-0" />

        {!compact && (
          <span
            className={`text-sm font-medium whitespace-nowrap
              ${mobile ? "" : "md:max-lg:hidden"}`}
          >
            {item.label}
          </span>
        )}
      </NavLink>
    );
  }

  return (
    <aside
      className={`bg-sidebar text-white
        flex-col h-dvh p-3
        ${
          mobile
            ? "flex w-60"
            : `hidden md:flex fixed left-0 top-0 z-50
              transition-[width] duration-300
              ${compact ? "w-[72px]" : "w-[72px] lg:w-60"}`
        }`}
    >

      {/* Logo */}

      {/* Logo */}

<div
  className={`flex items-center py-4 mb-6
    ${compact ? "justify-center" : "gap-3 px-2"}
    ${mobile ? "" : "md:max-lg:justify-center"}`}
>
  <img
    src="/studiq-logo.svg"
    alt="STUDIQ logo"
    className="h-11 w-11 rounded-lg object-contain shrink-0"
  />

  {!compact && (
    <div className={mobile ? "" : "md:max-lg:hidden"}>
      <h2 className="text-lg font-bold tracking-wider">
        STUDIQ
      </h2>

      <p className="text-[10px] text-slate-400">
        Your intelligent student companion
      </p>
    </div>
  )}
</div>

      {/* Navigation */}

      {!compact && (
        <p
          className={`text-[10px] font-semibold
            tracking-widest text-slate-500 px-3 mb-3
            ${mobile ? "" : "md:max-lg:hidden"}`}
        >
          WORKSPACE
        </p>
      )}

      <nav
        aria-label="Main navigation"
        className="space-y-2 overflow-y-auto"
      >
        {navigationItems.map(renderNavItem)}
      </nav>

      {/* Bottom Section */}

      <div className="mt-auto pt-4 space-y-4">

        {!compact && (
          <div
            className={`bg-sidebar-hover rounded-xl p-3
              ${mobile ? "" : "md:max-lg:hidden"}`}
          >

            <p className="text-xs font-semibold text-blue-300">
              SEMESTER {student.semester}
            </p>

            <p className="text-xs text-slate-300 mt-2">
              Week {student.currentWeek} of {student.totalWeeks}
            </p>

            <div className="h-1.5 bg-slate-700 rounded-full mt-3 overflow-hidden">

              <div
                className="h-full bg-accent rounded-full"
                style={{
                  width: `${Math.min(100, semesterProgress)}%`,
                }}
              />

            </div>

          </div>
        )}

        {renderNavItem(settingsItem)}

      </div>

    </aside>
  );
}

export default Sidebar;
