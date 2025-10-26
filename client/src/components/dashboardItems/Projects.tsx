import { useAuth } from "@/context/AuthContext";
import proImage from "../../assets/proImg.webp";
import { List, Plus, SortDesc } from "lucide-react";
import ProjectsCard from "./ProjectsCard";
import { NavLink } from "react-router-dom";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input"; // Assuming you're using a styled Input

const Projects = () => {
  const { projects, createProject, studioName } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");



  // Filter and sort projects
  const filteredProjects = useMemo(() => {
    if (!projects) return [];

    const filtered = projects.filter((project: any) =>
      project.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filtered.sort((a: any, b: any) => {
      if (sortOrder === "asc") {
        return a.title.localeCompare(b.title); // A-Z
      } else {
        return b.title.localeCompare(a.title); // Z-A
      }
    });
  }, [projects, searchTerm, sortOrder]);

  return (
    <>
      {projects && projects.length > 0 ? (
        <div className="flex flex-col w-full">
          {/* ✅ Top Navbar is ALWAYS visible */}
          <div className="flex text-white justify-between p-5">
            <h2 className="text-2xl">Projects</h2>
            <div className="flex gap-4 items-center text-white">
              <Input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border border-white/20 text-white px-2 py-1 rounded-md w-48"
              />
              <SortDesc
                size={20}
                className="cursor-pointer hover:text-white/80 transition-colors"
                onClick={() =>
                  setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
                }
                filter={`Sort by date (${sortOrder === "asc" ? "Oldest" : "Newest"})`}
              />
              <List
                size={20}
                className="cursor-pointer hover:text-white/80 transition-colors"
                onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
              />

              <button
                onClick={createProject}
                className="flex items-center gap-2 bg-violet-400 text-white px-3 py-1 rounded-md hover:bg-violet-500 hover:scale-105 transition duration-300"
              >
                <Plus size={20} />
                <span className="text-lg">New</span>
              </button>
              <NavLink
                to={`/dashboard/${studioName}/projects/recently_deleted`}
                className="flex items-center gap-2 text-white px-3 py-1 rounded-md hover:bg-[rgb(32,32,32)] hover:scale-105 transition duration-300"
              >
                Recently Deleted
              </NavLink>
            </div>
          </div>

          {/* ✅ Filtered result or fallback */}
          {filteredProjects.length > 0 ? (
            <ProjectsCard filteredProjects={filteredProjects} viewMode={viewMode} />
          ) : (
            <div className="flex flex-col justify-center items-center w-full min-h-[40vh] gap-4">
              <h2 className="text-white text-2xl">No projects found</h2>
              <span className="text-white/50 text-center max-w-md">
                Try a different keyword or clear your search to see all projects.
              </span>
            </div>
          )}
        </div>
      ) : (
        // No projects at all
        <div className="flex justify-center items-center w-full min-h-[50vh]">
          <div className="flex flex-col items-center justify-center gap-4">
            <img src={proImage} alt="Project placeholder" width={100} height={100} />
            <h2 className="text-2xl text-white">Your masterpiece from A to Z</h2>
            <span className="text-white/40 text-center max-w-md">
              Stay organized and keep all your episode assets in one spot for easy access.
            </span>
            <div className="flex gap-4">
              <button
                onClick={createProject}
                className="flex items-center gap-2 bg-violet-500 text-white px-4 py-2 rounded-md hover:bg-violet-600 hover:scale-105 transition duration-300"
              >
                <Plus size={20} />
                <span className="text-lg">New Project</span>
              </button>
              <NavLink
                to={`/dashboard/${studioName}/projects/recently_deleted`}
                className="flex items-center gap-2 text-white px-4 py-2 rounded-md hover:bg-[rgb(32,32,32)]  duration-150"
              >
                Recently Deleted
              </NavLink>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default Projects;
