import { create } from 'zustand';

type DialogId = 'createStudio' | 'createProject';

interface DialogState {
  dialogs: Record<DialogId, boolean>;
  isOpen: boolean;
  onOpen: (id: DialogId) => void;
  onClose: (id: DialogId) => void;
}

const useDialog = create<DialogState>((set) => ({
  dialogs: {
    createStudio: false,
    createProject: false,
  },
  isOpen: false,
  onOpen: (id: DialogId) =>
    set((state) => ({
      dialogs: { ...state.dialogs, [id]: true },
      isOpen: true,
    })),
  onClose: (id: DialogId) =>
    set((state) => ({
      dialogs: { ...state.dialogs, [id]: false },
      isOpen: Object.values({ ...state.dialogs, [id]: false }).some((open) => open),
    })),
}));

export { useDialog, type DialogId };