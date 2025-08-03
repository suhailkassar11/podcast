import {
  Calendar,
  Folder,
  Home,
  LogOut,
  Plus,
  Settings,
  User,
  UserPlus,
  Video,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { NavLink } from "react-router-dom"; // Import NavLink
import { Hint } from "./Hint";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import smile from "./../assets/smile.png";
import { Button } from "./ui/button";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/hooks/diologBox";
import CreateStudio from "./CreateStudio";

// Menu items.
const items = [
  {
    title: "Home",
    url: "home",
    icon: Home,
  },
  {
    title: "Project",
    url: "projects",
    icon: Folder,
  },
  {
    title: "Schedule",
    url: "schedule",
    icon: Calendar,
  },
];

const bottomItems = [
  {
    title: "open studio",
    url: "/studio",
    icon: Video,
  },
  {
    title: "Invite",
    url: "#", // Update this if it should navigate to a route
    icon: UserPlus,
  },
  {
    title: "Settings",
    url: "/dashboard/setting",
    icon: Settings,
  },
];

const popoverItems = [
  {
    title: "Manage account",
    icon: User,
    action: "",
    url: "/dashboard/setting",
  }, // Added url for navigation
  { title: "Log out", icon: LogOut, action: "logout", url: "" },
];

export function AppSidebar() {
  const { open } = useSidebar();
  const { logout, user, studioName,projects } = useAuth();
  const {onOpen}=useDialog()

  return (
    <>
    <Sidebar
      collapsible="icon"
      variant="floating"
      className={`bg-[rgb(21,21,21)] border-none outline-none !border-0 !border-transparent ${
        open ? "w-64" : "min-w-[80px]"
      }`}
      style={{ border: "none", borderWidth: 0 }}
    >
      <SidebarHeader
        className="flex flex-row justify-between items-center bg-[rgb(21,21,21)] border-none !border-0 !border-transparent"
        style={{ border: "none", borderWidth: 0 }}
      >
        <h2
          className={`text-lg font-semibold text-white ${
            open ? "block" : "hidden"
          } border-none !border-0 !border-transparent`}
          style={{ border: "none", borderWidth: 0 }}
        >
          VALWETWAVE
        </h2>
        <Hint side="right" label={`${open ? "close sidebar" : "open sidebar"}`}>
          <SidebarTrigger
            className="p-2 text-white border-none !border-0 !border-transparent"
            style={{ border: "none", borderWidth: 0, width: 20, height: 20 }}
          />
        </Hint>
      </SidebarHeader>
      <SidebarContent
        className="bg-[rgb(21,21,21)] border-none outline-none !border-0 !border-transparent flex flex-col justify-between h-full"
        style={{ border: "none", borderWidth: 0 }}
      >
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {studioName != null ? (
                items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    {open ? (
                      <SidebarMenuButton
                        className="hover:bg-[rgb(36,36,36)] text-white active:bg-gray-500 text-xl p-5 border-none !border-0 !border-transparent"
                        asChild
                        style={{ border: "none", borderWidth: 0 }}
                      >
                        <NavLink
                          to={`${item.title==="Home"?"/dashboard/home":`/dashboard/${studioName}/${item.url}`}`}
                          className={({ isActive }) =>
                            `flex items-center text-white hover:text-white border-none !border-0 !border-transparent ${
                              isActive ? "bg-gray-500" : "bg-black"
                            }`
                          }
                          style={{ border: "none", borderWidth: 0 }}
                        >
                          <item.icon
                            className="text-white border-none !border-0 !border-transparent"
                            style={{
                              border: "none",
                              borderWidth: 0,
                              width: 20,
                              height: 20,
                            }}
                          />
                          <span className="ml-2">{item.title}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    ) : (
                      <Hint side="right" label={item.title}>
                        <SidebarMenuButton
                          className="hover:bg-[rgb(36,36,36)] text-white border-none p-5 !border-0 !border-transparent"
                          asChild
                          style={{ border: "none", borderWidth: 0 }}
                        >
                          <NavLink
                           to={`${item.title==="Home"?"/dashboard/home":`/dashboard/${studioName}/${item.title.toLowerCase()}`}`}
                            className="flex items-center text-white hover:text-white border-none !border-0 !border-transparent"
                            style={{ border: "none", borderWidth: 0 }}
                          >
                            <item.icon
                              className="text-white border-none !border-0 !border-transparent"
                              style={{
                                border: "none",
                                borderWidth: 0,
                                width: 20,
                                height: 20,
                              }}
                            />
                          </NavLink>
                        </SidebarMenuButton>
                      </Hint>
                    )}
                  </SidebarMenuItem>
                ))
              ) : (
                <SidebarMenuButton
                  className="hover:bg-[rgb(36,36,36)] text-white items-center hover:text-white active:bg-gray-500 text-xl p-5 border-none !border-0 !border-transparent"
                  // asChild
                  style={{ border: "none", borderWidth: 0 }}
                  onClick={()=>onOpen("createStudio")}
                >
                  <Plus className="text-white border-none !border-0 !border-transparent"
                              style={{
                                border: "none",
                                borderWidth: 0,
                                width: 20,
                                height: 20,
                              }}/> <span className="ml-2">Create Studio</span>
                </SidebarMenuButton>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="pb-12">
              {bottomItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {open ? (
                    <SidebarMenuButton
                      className="hover:bg-[rgb(36,36,36)] p-5 w-full text-white text-xl border-none !border-0 !border-transparent"
                      asChild
                      style={{ border: "none", borderWidth: 0 }}
                    >
                      <NavLink
                        to={`${item.url}/${studioName}`}
                        className="flex items-center text-white hover:text-white border-none !border-0 !border-transparent"
                        style={{ border: "none", borderWidth: 0 }}
                      >
                        <item.icon
                          className="text-white border-none !border-0 !border-transparent"
                          style={{
                            border: "none",
                            borderWidth: 0,
                            width: 20,
                            height: 20,
                          }}
                        />
                        <span className="ml-2">{item.title}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  ) : (
                    <Hint side="right" label={item.title}>
                      <SidebarMenuButton
                        className="hover:bg-[rgb(36,36,36)] text-white p-5 border-none !border-0 !border-transparent"
                        asChild
                        style={{ border: "none", borderWidth: 0 }}
                      >
                        <NavLink
                          to={item.url}
                          className="flex items-center text-white hover:text-white border-none !border-0 !border-transparent"
                          style={{ border: "none", borderWidth: 0 }}
                        >
                          <item.icon
                            className="text-white border-none !border-0 !border-transparent"
                            style={{
                              border: "none",
                              borderWidth: 0,
                              width: 20,
                              height: 20,
                            }}
                          />
                        </NavLink>
                      </SidebarMenuButton>
                    </Hint>
                  )}
                </SidebarMenuItem>
              ))}
              <Popover>
                <PopoverTrigger>
                  <Hint side="right" label={user?.username || "User"}>
                    <img
                      src={smile}
                      alt="smile"
                      className="hover:rotate-45 p-0 hover:duration-300 h-14 w-14"
                    />
                  </Hint>
                </PopoverTrigger>
                <PopoverContent className="bg-[rgb(21,21,21)] flex flex-col justify-start border-none !border-0 !border-transparent left-11 relative rounded-xl">
                  {popoverItems.map((item, index) => (
                    <Button
                      key={index}
                      asChild={!!item.url && item.action !== "logout"} // This causes the type error
                      onClick={item.action === "logout" ? logout : undefined}
                      className="text-xl hover:bg-[rgb(31,31,31)] w-full flex justify-start items-center border-none !border-0 !border-transparent"
                      style={{ border: "none", borderWidth: 0 }}
                    >
                      {item.url && item.action !== "logout" ? (
                        <NavLink to={item.url}>
                          <item.icon
                            className="text-white border-none !border-0 !border-transparent"
                            style={{
                              width: 20,
                              height: 20,
                              border: "none",
                              borderWidth: 0,
                            }}
                          />
                          <span className="ml-2">{item.title}</span>
                        </NavLink>
                      ) : (
                        <>
                          <item.icon
                            className="text-white border-none !border-0 !border-transparent"
                            style={{
                              width: 20,
                              height: 20,
                              border: "none",
                              borderWidth: 0,
                            }}
                          />
                          <span className="ml-2">{item.title}</span>
                        </>
                      )}
                    </Button>
                  ))}
                </PopoverContent>
              </Popover>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
    <CreateStudio/>
    </>
  );
}
