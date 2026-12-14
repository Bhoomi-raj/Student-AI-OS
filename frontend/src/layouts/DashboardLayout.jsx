
import { Outlet } from "react-router-dom";

import Sidebar from "../components/common/Sidebar";
import MobileSidebar from "../components/common/MobileSidebar";
import Navbar from "../components/common/Navbar";

import useLayout from "../hooks/useLayout";

function DashboardLayout() {
  const { collapsed } = useLayout();

  return (
    <div className="min-h-screen bg-background">

      <Sidebar />

      <MobileSidebar />

      <div
        className={`min-h-screen flex flex-col
          min-w-0 transition-[margin] duration-300
          ${
            collapsed
              ? "md:ml-[72px]"
              : "md:ml-[72px] lg:ml-60"
          }`}
      >

        <Navbar />

        <main
          className="flex-1 min-w-0
            p-3 sm:p-4 lg:p-6"
        >
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;
