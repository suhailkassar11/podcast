import { useAuth } from '@/context/AuthContext';
import { Copy, Folder, Link, MoreHorizontal, Pen, RefreshCcw, Trash } from 'lucide-react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';


const RemovedProjectCards = () => {
    const { removedProjects, permanentlyRemovedProject, restoreProject } = useAuth();

    // Function to format deleted_at timestamp
    const formatDeletedAt = (deletedAt: Date) => {
        if (!deletedAt) return 'N/A'; // Handle null or undefined
        try {
            const date = new Date(deletedAt);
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
            {removedProjects.map((item, index) => (
                <div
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
                            <h2 className="text-white text-lg font-semibold">{item.title}</h2>
                            <span className="text-white/50 text-sm">
                                Deleted: {formatDeletedAt(item.DeletedAt)}
                            </span>
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger>
                                <MoreHorizontal
                                    className="text-white/70 cursor-pointer group-hover:opacity-100 hover:bg-white/20 transition hover:duration-300 rounded-md opacity-0 hover:text-white p-1"
                                    size={30}
                                />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-[rgb(21,21,21)] border-none text-white/90 text-base p-2">

                                <div>

                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <DropdownMenuItem
                                                onSelect={(e) => e.preventDefault()}
                                                className="text-base flex items-center gap-2 py-2 cursor-pointer hover:bg-[rgb(32,32,32)] hover:text-white transition-colors duration-300 focus:bg-[rgb(32,32,32)] focus:text-white"
                                            >
                                                <Trash
                                                    size={20}
                                                    className="text-white hover:text-white outline-none border-none"
                                                />
                                                <span>Remove</span>
                                            </DropdownMenuItem>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="bg-[rgb(21,21,21)] text-white/90 border-none">
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete the project "
                                                    {item.title}" from the server.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel className="text-black hover:bg-white/70 outline-none border-none cursor-pointer">
                                                    Cancel
                                                </AlertDialogCancel>
                                                <AlertDialogAction
                                                    className="bg-red-600 hover:bg-red-700 cursor-pointer"
                                                    onClick={() => permanentlyRemovedProject(item.id)}
                                                >
                                                    Delete Permanently
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                    <DropdownMenuItem
                                        onClick={()=>restoreProject(item.id)}
                                        className="text-base flex items-center gap-2 py-2 cursor-pointer hover:bg-[rgb(32,32,32)] hover:text-white transition-colors duration-300 focus:bg-[rgb(32,32,32)] focus:text-white"
                                    >
                                        <RefreshCcw
                                            size={20}
                                            className="text-white hover:text-white outline-none border-none"
                                        />
                                        <span>Restore</span>
                                    </DropdownMenuItem>
                                </div>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default RemovedProjectCards;