import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout() {
  return (
    <div className="min-h-screen bg-darkBg text-white flex">
      <Sidebar />
      <div className="flex-1 pt-14 lg:pt-0">
        <Outlet />
      </div>
    </div>
  );
}
