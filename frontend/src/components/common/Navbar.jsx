
import { useLocation } from "react-router-dom";

import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import {
  navigationItems,
  settingsItem,
} from "../../constants/navigation";

import useLayout from "../../hooks/useLayout";
import useSemesterProgress from "../../hooks/useSemesterProgress";

import SearchBar from "./SearchBar";
import NotificationPanel from "./NotificationPanel";
import ProfileDropdown from "./ProfileDropdown";

function Navbar() {
  const location = useLocation();

  const {
    collapsed,
    toggleSidebar,
    openMobileSidebar,
  } = useLayout();

  const {
    semesterNumber,
    loading,
    error,
  } = useSemesterProgress();

  const pages = [
    ...navigationItems,
    settingsItem,
    { label: "Profile", path: "/profile" },
  ];

  const currentPage = pages.find(
    (page) =>
      location.pathname === page.path ||
      (
        page.path !== "/" &&
        location.pathname.startsWith(`${page.path}/`)
      )
  );

  return (
    <header
      className="sticky top-0 z-40 h-16
        bg-surface border-b border-border
        flex items-center justify-between
        gap-3 px-3 sm:px-6"
    >
      <div className="flex items-center gap-3 min-w-0">

        <button
          type="button"
          onClick={openMobileSidebar}
          aria-label="Open navigation"
          className="md:hidden p-2 rounded-lg
            hover:bg-background text-text-secondary"
        >
          <Menu size={22} />
        </button>

        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          className="hidden lg:flex p-2 rounded-lg
            hover:bg-background text-text-secondary"
        >
          {collapsed
            ? <PanelLeftOpen size={20} />
            : <PanelLeftClose size={20} />}
        </button>

        <div className="min-w-0">

          <h1 className="text-base sm:text-lg
            font-semibold truncate">

            {currentPage?.label || "Dashboard"}

          </h1>

          <p className="hidden sm:block text-xs text-text-secondary">
            {loading
              ? "Loading semester..."
              : semesterNumber !== null
                ? `Semester ${semesterNumber}`
                : error
                  ? "Semester unavailable"
                  : "No active semester"}
          </p>

        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">

        <div className="hidden xl:block">
          <SearchBar />
        </div>

        <NotificationPanel />

        <ProfileDropdown />

      </div>

    </header>
  );
}

export default Navbar;
