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

interface Projects {
  id: number;
  title: string;
  created_at: Date;
  image?: string;
}

const ProjectsCard = ({ filteredProjects,viewMode }: { filteredProjects: Projects[],viewMode: "grid" | "list" }) => {
  const { removeProject, renameProject, studioName } = useAuth();
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState<string>('');
  // const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingProjectId !== null && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingProjectId]);

  const handleMenuAction = (label: string, projectId: number, currentTitle: string) => {
    if (label === 'Copy Project Link') {
      toast.success('Project link copied!');
    } else if (label === 'Copy project ID') {
      navigator.clipboard.writeText(projectId.toString());
      toast.success('Project ID copied!');
    } else if (label === 'Rename') {
      setEditingProjectId(projectId);
      setNewTitle(currentTitle);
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
      toast.success('Project renamed successfully');
    } catch (error) {
      toast.error('Failed to rename project');
    }
    setEditingProjectId(null);
    setNewTitle('');
  };

  const formatDeletedAt = (createdAt: Date) => {
    if (!createdAt) return 'N/A';
    try {
      const date = new Date(createdAt);
      if (isNaN(date.getTime())) return 'Invalid date';
      return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      });
    } catch {
      return 'Error formatting date';
    }
  };

  return (
      <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 p-5" : "space-y-4 p-5"}>
        {(filteredProjects ?? []).map((item) => (
          <div
            key={item.id}
            className={
              viewMode === 'grid'
                ? "bg-transparent rounded-lg overflow-hidden group shadow-lg hover:shadow-xl transition-shadow duration-300"
                : 'bg-[rgb(32,32,32)] hover:bg-[rgb(48,48,48)] flex items-center justify-between p-4 rounded-md group shadow-sm'
            }
          >
            <NavLink
              to={`/dashboard/${studioName}/projects/${item.id}`}
              state={{ title: item.title }}
             className="block"
            >
              {viewMode === 'grid' ? (
                item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-52 object-cover bg-[rgb(21,21,21)]"
                  />
                ) : (
                  <div className="w-full h-52 bg-[rgb(32,32,32)] flex items-center justify-center">
                    <Folder className="text-white/70" size={30} />
                  </div>
                )
              ) : null}
              <div className="mt-2">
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
                      onClick={(e) => e.stopPropagation()}
                      onBlur={() => setTimeout(() => handleRename(item.id), 100)}
                    />
                  </form>
                ) : (
                  <div className="flex flex-col gap-1">
                    <h2 className="text-white text-lg font-semibold truncate">{item.title}</h2>
                    <span className="text-white/50 text-sm">
                      created: {formatDeletedAt(item.created_at)}
                    </span>
                  </div>
                )}
              </div>
            </NavLink>

            <DropdownMenu>
              <DropdownMenuTrigger onClick={(e) => e.stopPropagation()}>
                <MoreHorizontal
                  className="text-white/70 cursor-pointer group-hover:opacity-100 hover:bg-white/20 transition hover:duration-300 rounded-md opacity-0 hover:text-white p-1"
                  size={24}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[rgb(21,21,21)] border-none text-white/90 text-base p-2">
                {menuList.map((menuItem, menuIndex) => (
                  <DropdownMenuItem
                    key={menuIndex}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMenuAction(menuItem.label, item.id, item.title);
                    }}
                    className="text-base flex items-center gap-2 py-2 cursor-pointer hover:bg-[rgb(32,32,32)] hover:text-white transition-colors duration-300 focus:bg-[rgb(32,32,32)] focus:text-white"
                  >
                    <menuItem.logo size={20} />
                    <span>{menuItem.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </div>
  );
};

export default ProjectsCard;
