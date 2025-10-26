import { createContext, useContext, useMemo, type ReactNode } from "react";

interface SocketContextType {
  socket: WebSocket | null;
}

// Create context with default value
const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
}

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};

export const SocketProvider = ({ children }: SocketProviderProps) => {

  const socket = useMemo(() => new WebSocket("ws://localhost:8080/signalling"), [])
  console.log("socket is connected",socket)

  return (
    <SocketContext.Provider value={{
      socket
    }}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook