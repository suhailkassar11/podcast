import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/hooks/diologBox";
import { useEffect, useState } from "react";

const CreateStudio = () => {
  const [isMounted, setIsMounted] = useState(false);
  const { dialogs, onClose, onOpen } = useDialog();
  const { createStudio } = useAuth();
  const [studioName, setStudioName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createStudio(studioName);
    } catch (err) {
      console.error("Create studio failed:", err);
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <Dialog
      open={dialogs.createStudio}
      onOpenChange={(open) =>
        open ? onOpen("createStudio") : onClose("createStudio")
      }
    >
      <DialogContent className="bg-white/10 border-none outline-none rounded-md text-white">
        <DialogHeader>
          <DialogTitle className="font-bold text-2xl font-serif">
            Create Studio
          </DialogTitle>
        </DialogHeader>
        <form action="submit" onSubmit={handleSubmit} className="flex flex-col">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-xl">
              Name
            </label>
            <input
              type="text"
              id="name"
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              className="p-2 text-white text-lg outline-none bg-gray-600 rounded-md"
            />
          </div>
          <div className="flex justify-end p-4">
            <button
              type="submit"
              className="flex bg-black/70 p-4 rounded-lg text-white text-lg cursor-pointer w-fit"
            >
              Create Studio
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateStudio;