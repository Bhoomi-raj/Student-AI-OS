
import { NavLink, Link } from "react-router-dom";

import {
  navigationItems,
  settingsItem,
} from "../../constants/navigation";

import useLayout from "../../hooks/useLayout";
import useSemesterProgress from "../../hooks/useSemesterProgress";

function Sidebar({ mobile = false }) {
  const {
    collapsed,
    closeMobileSidebar,
  } = useLayout();

  const {
    activeSemester,
    semesterNumber,
    currentWeek,
    totalWeeks,
    progress,
    validDates,
    loading,
    error,
  } = useSemesterProgress();

  const compact = !mobile && collapsed;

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

            {loading ? (

              <p className="text-xs text-slate-300">
                Loading semester...
              </p>

            ) : activeSemester ? (

              <>
                <p className="text-xs font-semibold text-blue-300">
                  SEMESTER {semesterNumber}
                </p>

                {validDates ? (
                  <>
                    <p className="text-xs text-slate-300 mt-2">
                      {currentWeek === 0
                        ? "Semester has not started"
                        : `Week ${currentWeek} of ${totalWeeks}`}
                    </p>

                    <div
                      role="progressbar"
                      aria-label="Semester progress"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-1.5 bg-slate-700
                        rounded-full mt-3 overflow-hidden"
                    >
                      <div
                        className="h-full bg-accent rounded-full
                          transition-all duration-500"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>

                    <p className="text-[10px] text-slate-400 mt-2">
                      {progress}% completed
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-400 mt-2">
                    Semester dates unavailable
                  </p>
                )}
              </>

            ) : (

              <>
                <p className="text-xs font-semibold text-blue-300">
                  {error
                    ? "SEMESTER UNAVAILABLE"
                    : "NO ACTIVE SEMESTER"}
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  {error
                    ? "Unable to load semester information."
                    : "Create or activate a semester to track your progress."}
                </p>

                <Link
                  to="/academics/semesters"
                  onClick={
                    mobile ? closeMobileSidebar : undefined
                  }
                  className="inline-block text-xs font-medium
                    text-blue-300 hover:text-white mt-3"
                >
                  Manage semesters
                </Link>
              </>

            )}

          </div>
        )}

        {renderNavItem(settingsItem)}

      </div>

    </aside>
  );
}

export default Sidebar;
