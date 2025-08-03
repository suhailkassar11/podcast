
import { useAuth } from '@/context/AuthContext';
import { Copy, Folder, Link, MoreHorizontal, Pen, Trash } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { NavLink } from 'react-router-dom';


const menuList = [
  { logo: Link, label: 'Copy Project Link' },
  { logo: Pen, label: 'Rename' },
  { logo: Trash, label: 'Remove' },
  { logo: Copy, label: 'Copy project ID' },
];

const ProjectsCard = () => {
  const { projects, removeProject, renameProject,studioName} = useAuth();
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingProjectId !== null && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select(); // Optional: selects the full text
    }
  }, [editingProjectId]);


  const handleMenuAction = (label: string, projectId: number, currentTitle: string) => {
    if (label === 'Copy Project Link') {
      console.log(`Copying link for project ID: ${projectId}`);
      toast.success('Project link copied!');
    } else if (label === 'Copy project ID') {
      navigator.clipboard.writeText(projectId.toString());
      toast.success('Project ID copied!');
    } else if (label === 'Rename') {
      setEditingProjectId(projectId);
      setNewTitle(currentTitle); // Prefill with current title
    } else if (label === 'Remove') {
      removeProject(projectId);
      toast.success('Project removed successfully');
    }
  };

  const handleRename = async (projectId: number) => {
    if (!newTitle.trim()) {
      toast.error('Project title cannot be empty');
      setEditingProjectId(null);
      setNewTitle('');
      return;
    }
    if (newTitle.trim().length > 30) {
      toast.error('Project title cannot exceed 30 characters');
      setEditingProjectId(null);
      setNewTitle('');
      return;
    }
    try {
      await renameProject(projectId, newTitle.trim());
      // Optionally update local state to avoid refetching
      // setProjects((prev) =>
      //   prev.map((p) => (p.id === projectId ? { ...p, title: newTitle.trim() } : p))
      // );
      toast.success('Project renamed successfully');
    } catch (error) {
      console.error('Error renaming project:', error);
      toast.error('Failed to rename project');
    }
    setEditingProjectId(null);
    setNewTitle('');
  };
  const formatDeletedAt = (createdAt: Date) => {
    if (!createdAt) return 'N/A'; // Handle null or undefined
    try {
      const date = new Date(createdAt);
      if (isNaN(date.getTime())) return 'Invalid date'; // Handle invalid date
      return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata', // Use IST timezone
      }); // e.g., "13 July 2025, 6:55 PM"
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Error formatting date';
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 p-5">
      {projects.map((item, index) => (
        <NavLink
         to={`/dashboard/${studioName}/projects/${item.id}`}
         state={{ title: item.title }} // ✅ Pass the title as state
          key={index}
          className="bg-transparent cursor-pointer rounded-lg overflow-hidden group shadow-lg hover:shadow-xl transition-shadow duration-300"
        
        >
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-52 object-cover bg-[rgb(21,21,21)]"
            />
          ) : (
            <div className="w-full h-52 bg-[rgb(32,32,32)] hover:bg-[rgb(48,48,48)] flex items-center justify-center">
              <Folder className="text-white/70" size={30} />
            </div>
          )}
          <div className="p-4 flex justify-between items-start">
            <div className="flex flex-col gap-1">
              {editingProjectId === item.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRename(item.id);
                  }}
                >
                  <Input
                    ref={inputRef}
                    autoFocus
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Enter project title"
                    className="text-white text-lg bg-transparent border-b-2 border-white border-none font-semibold w-full"
                    onBlur={() => {
                      // Delay to allow outside clicks like dropdown to register
                      setTimeout(() => handleRename(item.id), 100);
                    }}
                  />
                </form>
              ) : (
                <div className="flex flex-col gap-1">
                  <h2 className="text-white text-lg font-semibold">{item.title}</h2>
                  <span className="text-white/50 text-sm">
                    created: {formatDeletedAt(item.created_at)}
                  </span>
                </div>

              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <MoreHorizontal
                  className="text-white/70 cursor-pointer group-hover:opacity-100 hover:bg-white/20 transition hover:duration-300 rounded-md opacity-0 hover:text-white p-1"
                  size={30}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[rgb(21,21,21)] border-none text-white/90 text-base p-2">
                {menuList.map((menuItem, menuIndex) => (
                  <DropdownMenuItem
                    key={menuIndex}
                    onClick={() => handleMenuAction(menuItem.label, item.id, item.title)}
                    className="text-base flex items-center gap-2 py-2 cursor-pointer hover:bg-[rgb(32,32,32)] hover:text-white transition-colors duration-300 focus:bg-[rgb(32,32,32)] focus:text-white"
                  >
                    <menuItem.logo
                      size={20}
                      className="text-white hover:text-white outline-none border-none"
                    />
                    <span>{menuItem.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </NavLink>
      ))}
    </div>
  );
};

export default ProjectsCard;
