import { useState, useEffect, useRef, useMemo } from "react";
import { useLocation, useParams } from "react-router-dom";
import MyStudioNavbar from "./MyStudioNavbar";
import LeftSideMyStudio from "./LeftSideMyStudio";
import RightSideMyStudio from "./RightSideMyStudio";
import PodcastUI from "./PodcastUi";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

const MyStudio = () => {
  const location = useLocation();
  const { studioName } = useParams();
  const { sessionCode: contextSessionCode } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const searchSessionCode = searchParams.get("session_code"); // ✅ CORRECTED

  const sessionCode = useMemo(
    () => searchSessionCode || contextSessionCode,
    [searchSessionCode, contextSessionCode]
  );

  const [inSession, setInSession] = useState(false);
  const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 1;

  const connectWebSocket = () => {
    console.log("🔗 Trying WebSocket with sessionCode:", sessionCode);
    if (!sessionCode) {
      toast.error("No session code provided");
      return;
    }

    const socket = new WebSocket(
      `ws://localhost:8080/signaling?session_code=${sessionCode}`
    );
    wsRef.current = socket;

    socket.onopen = () => {
      console.log("✅ WebSocket connected");
      setIsWebSocketConnected(true);
      reconnectAttempts.current = 0;
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("📩 Message from server:", data);

        if (data.type === "session_ended") {
          toast.error("Session ended");
          setInSession(false);
          setIsWebSocketConnected(false);
        }
      } catch (err) {
        console.error("Invalid message format:", err);
      }
    };

    socket.onerror = (error) => {
      console.error("❌ WebSocket error:", error);
      toast.error("WebSocket error occurred");
    };

    socket.onclose = (event) => {
      console.warn(`⚠️ WebSocket closed with code: ${event.code}`);
      setIsWebSocketConnected(false);

      if (
        event.code !== 1000 &&
        event.code !== 1001 &&
        reconnectAttempts.current < maxReconnectAttempts
      ) {
        reconnectAttempts.current++;
        console.log(`🔁 Reconnecting attempt ${reconnectAttempts.current}`);
        setTimeout(connectWebSocket, 2000);
      } else if (reconnectAttempts.current >= maxReconnectAttempts) {
        toast.error("Unable to reconnect. Please reload the page.");
      }
    };
  };

  useEffect(() => {
    // Only connect if sessionCode is available
    if (sessionCode) {
      connectWebSocket();
    } else {
      console.warn("🚫 Skipping WebSocket connection. sessionCode not available yet.");
    }

    return () => {
      if (wsRef.current) {
        console.log("🧹 Cleaning up WebSocket");
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [sessionCode]); // ✅ REACT TO CHANGES IN sessionCode

  return (
    <div className="bg-[rgb(21,21,21)] flex flex-col w-full h-screen">
      <MyStudioNavbar />
      <div className="justify-center h-full flex items-center">
        {inSession ? (
          <PodcastUI
            sessionCode={sessionCode}
            setInSession={setInSession}
            wsRef={wsRef}
          />
        ) : (
          <div className="flex justify-around gap-28 items-center">
            <LeftSideMyStudio
              sessionCode={sessionCode}
              setInSession={setInSession}
              isWebSocketConnected={isWebSocketConnected}
            />
            <RightSideMyStudio />
          </div>
        )}
      </div>
    </div>
  );
};

export default MyStudio;
