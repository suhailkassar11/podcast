import { Outlet } from "react-router-dom";
import Dashboard from "./Dashboard";
import { AppSidebar } from "./Sidebar";
import { SidebarProvider } from "./ui/sidebar";
const Studio = () => {
  return (
    <div className="flex w-full h-full bg-[rgb(21,21,21)]">
      <div className="">
        <SidebarProvider>
          <AppSidebar />
        </SidebarProvider>
      </div>
      <div className="pt-3 w-full ">
        <Dashboard/>
      </div>
    </div>
  );
};

export default Studio;
