import { NavLink, useLocation, useParams } from "react-router-dom";
import image from "../../assets/proImg.webp";
import { useAuth } from "@/context/AuthContext";
import { ChevronRight, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const ProjectDetails = () => {
  const { studioName, projects, renameProject, createSession } = useAuth();
  const location = useLocation();
  const { projectId } = useParams();
  const { title: passedTitle } = location.state || {};

  const fallbackProject = projects.find((p) => p.id === Number(projectId));
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(passedTitle || fallbackProject?.title || "");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const handleRename = async () => {
    if (!title.trim()) {
      toast.error("Project title cannot be empty");
      return;
    }
    if (title.trim().length > 30) {
      toast.error("Project title cannot exceed 30 characters");
      return;
    }
    try {
      await renameProject(Number(projectId), title.trim());
    } catch (err) {
      toast.error("Failed to rename project");
    }
    setEditing(false);
  };

  const handleCreateSession = async () => {
    if (!projectId) {
      toast.error("No project selected");
      return;
    }
    try {
      await createSession(Number(projectId));
    } catch (err) {
      toast.error("Failed to create session");
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex items-center text-center p-4 shadow-2xl w-full gap-2">
        <NavLink
          to={`/dashboard/${studioName}/projects`}
          className="text-white/80 text-xl hover:text-white cursor-pointer"
        >
          Projects
        </NavLink>
        <ChevronRight size={20} className="text-white/80" />
        {editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRename();
            }}
          >
            <Input
              ref={inputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => {
                setTimeout(handleRename, 100);
              }}
              className="text-white text-xl bg-transparent border-b border-white outline-none w-[250px]"
            />
          </form>
        ) : (
          <h2
            className="text-white/90 text-xl cursor-pointer"
            onClick={() => setEditing(true)}
          >
            {title || "Untitled Project"}
          </h2>
        )}
      </div>

      <div className="h-full flex flex-col gap-2 justify-center items-center">
        <div className="flex flex-col items-center">
          <img src={image} alt="image" width={100} height={100} />
          <h2 className="text-2xl text-white/70">Start creating</h2>
          <p className="text-white/80">
            Record something, dive into editing or upload files to use here. Ask AI
          </p>
        </div>
        <button
          onClick={handleCreateSession}
          className="bg-[rgb(36,36,36)] hover:bg-[rgb(50,50,50)] transition-colors duration-300 flex flex-col items-start w-56 p-6 rounded-2xl shadow-md cursor-pointer"
        >
          <Video className="text-violet-500 mb-3" size={32} />
          <h2 className="text-white text-lg font-semibold mb-1">Record</h2>
          <p className="text-white/70 text-sm text-center">Record or live stream</p>
        </button>
      </div>
    </div>
  );
};

export default ProjectDetails;