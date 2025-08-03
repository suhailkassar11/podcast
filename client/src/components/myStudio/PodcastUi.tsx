import { useState, useEffect, useRef } from "react";
import { Button } from "../ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Camera, CameraOff, Mic, MicOff, Video, Link as LinkIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ChatMessage {
  type: "chat";
  username: string;
  message: string;
  timestamp: string;
}

interface PodcastUIProps {
  sessionCode: string | null;
  setInSession: (inSession: boolean) => void;
  wsRef: React.MutableRefObject<WebSocket | null>;
}

const PodcastUI = ({ sessionCode, setInSession, wsRef }: PodcastUIProps) => {
  const { user,studioName } = useAuth();
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const [selectedMic, setSelectedMic] = useState<string | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const initializeMedia = async () => {
      try {
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = streamRef.current;
        }
        const devices = await navigator.mediaDevices.enumerateDevices();
        setCameras(devices.filter((device) => device.kind === "videoinput"));
        setMicrophones(devices.filter((device) => device.kind === "audioinput"));
      } catch (err) {
        console.error("Error accessing media devices:", err);
        toast.error("Failed to access camera or microphone");
      }
    };

    const initializeWebRTC = async () => {
      if (!wsRef.current || !sessionCode) {
        toast.error("No WebSocket connection or session code available");
        setInSession(false);
        return;
      }
      try {
        peerConnectionRef.current = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });
        peerConnectionRef.current.onicecandidate = (event) => {
          if (event.candidate && wsRef.current) {
            wsRef.current.send(
              JSON.stringify({
                type: "ice-candidate",
                candidate: event.candidate,
                userId: user?.id,
              })
            );
          }
        };
        peerConnectionRef.current.ontrack = (event) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0];
          }
        };

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) =>
            peerConnectionRef.current!.addTrack(track, streamRef.current!)
          );
        }
        const offer = await peerConnectionRef.current.createOffer();
        await peerConnectionRef.current.setLocalDescription(offer);
        wsRef.current.send(
          JSON.stringify({
            type: "offer",
            offer,
            userId: user?.id,
          })
        );

        wsRef.current.onmessage = async (event) => {
          const msg = JSON.parse(event.data);
          if (msg.type === "offer" && msg.userId !== user?.id) {
            await peerConnectionRef.current?.setRemoteDescription(
              new RTCSessionDescription(msg.offer)
            );
            const answer = await peerConnectionRef.current?.createAnswer();
            await peerConnectionRef.current?.setLocalDescription(answer);
            wsRef.current?.send(
              JSON.stringify({
                type: "answer",
                answer,
                userId: user?.id,
              })
            );
          } else if (msg.type === "answer" && msg.userId !== user?.id) {
            await peerConnectionRef.current?.setRemoteDescription(
              new RTCSessionDescription(msg.answer)
            );
          } else if (msg.type === "ice-candidate" && msg.userId !== user?.id) {
            await peerConnectionRef.current?.addIceCandidate(
              new RTCIceCandidate(msg.candidate)
            );
          } else if (msg.type === "chat") {
            setChatMessages((prev) => [...prev, msg as ChatMessage]);
          } else if (msg.type === "session_ended") {
            cleanup();
            toast.error("Session ended");
            setInSession(false);
          }
        };
      } catch (error) {
        console.error("Error initializing WebRTC:", error);
        toast.error("Failed to initialize session");
        cleanup();
      }
    };

    initializeMedia();
    initializeWebRTC();

    return () => cleanup();
  }, [sessionCode, user, setInSession, wsRef]);

  const cleanup = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    setChatMessages([]);
    setIsRecording(false);
    recordedChunksRef.current = [];
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };

  const handleRecordToggle = () => {
    if (!isRecording) {
      if (streamRef.current) {
        recordedChunksRef.current = [];
        mediaRecorderRef.current = new MediaRecorder(streamRef.current, {
          mimeType: "video/webm;codecs=vp8,opus",
        });
        mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
            recordedChunksRef.current.push(event.data);
          }
        };
        mediaRecorderRef.current.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `recording-${new Date().toISOString()}.webm`;
          a.click();
          URL.revokeObjectURL(url);
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
      }
    } else {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    }
  };

  const handleSelectCamera = async (deviceId: string) => {
    setSelectedCamera(deviceId);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: deviceId } },
        audio: selectedMic ? { deviceId: { exact: selectedMic } } : true,
      });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = streamRef.current;
      }
      if (peerConnectionRef.current) {
        const senders = peerConnectionRef.current.getSenders();
        const videoTrack = streamRef.current.getVideoTracks()[0];
        const sender = senders.find((s) => s.track?.kind === "video");
        if (sender) {
          sender.replaceTrack(videoTrack);
        }
      }
    } catch (err) {
      console.error("Error switching camera:", err);
      toast.error("Failed to switch camera");
    }
  };

  const handleSelectMic = async (deviceId: string) => {
    setSelectedMic(deviceId);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: selectedCamera ? { deviceId: { exact: selectedCamera } } : true,
        audio: { deviceId: { exact: deviceId } },
      });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = streamRef.current;
      }
      if (peerConnectionRef.current) {
        const senders = peerConnectionRef.current.getSenders();
        const audioTrack = streamRef.current.getAudioTracks()[0];
        const sender = senders.find((s) => s.track?.kind === "audio");
        if (sender) {
          sender.replaceTrack(audioTrack);
        }
      }
    } catch (err) {
      console.error("Error switching microphone:", err);
      toast.error("Failed to switch microphone");
    }
  };

  const handleSendMessage = () => {
    if (chatInput.trim() && wsRef.current) {
      const message: ChatMessage = {
        type: "chat",
        username: user?.username || "Guest",
        message: chatInput,
        timestamp: new Date().toISOString(),
      };
      wsRef.current.send(JSON.stringify(message));
      setChatMessages((prev) => [...prev, message]);
      setChatInput("");
    }
  };

  const handleCopyInviteLink = () => {
    if (sessionCode) {
      const inviteLink = `${window.location.origin}/studio/${studioName}?session_code=${sessionCode}`;
      navigator.clipboard.writeText(inviteLink);
      toast.success("Invite link copied to clipboard");
    }
  };

  const handleLeaveSession = () => {
    cleanup();
    setInSession(false);
  };

  return (
    <div className="w-full h-full flex gap-2 p-4">
      <div className="flex flex-col w-[30%] gap-2">
        <div className="flex gap-3 flex-wrap">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-1/2 h-48 rounded-md bg-black object-cover"
          />
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-1/2 h-48 rounded-md bg-black object-cover"
          />
        </div>
        <div className="flex flex-col gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="bg-white/10 text-white p-2 justify-between rounded-md flex items-center gap-2 hover:bg-white/15">
              <div className="gap-3 items-center flex">
                {cameraOn ? <Camera /> : <CameraOff />}
                <span>
                  {selectedCamera
                    ? cameras.find((cam) => cam.deviceId === selectedCamera)?.label
                    : "Select Camera"}
                </span>
              </div>
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black text-white text-xl border-none">
              {cameras.length > 0 ? (
                cameras.map((device) => (
                  <DropdownMenuItem
                    key={device.deviceId}
                    onClick={() => handleSelectCamera(device.deviceId)}
                    className="hover:bg-gray-700 cursor-pointer"
                  >
                    {device.label}
                  </DropdownMenuItem>
                ))
              ) : (
                <DropdownMenuItem disabled>No cameras found</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger className="bg-white/10 text-white p-2 justify-between rounded-md flex items-center gap-2 hover:bg-white/15">
              <div className="gap-3 items-center flex">
                {micOn ? <Mic /> : <MicOff />}
                <span>
                  {selectedMic
                    ? microphones.find((mic) => mic.deviceId === selectedMic)?.label
                    : "Select Microphone"}
                </span>
              </div>
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black text-white text-xl border-none">
              {microphones.length > 0 ? (
                microphones.map((device) => (
                  <DropdownMenuItem
                    key={device.deviceId}
                    onClick={() => handleSelectMic(device.deviceId)}
                    className="hover:bg-gray-700 cursor-pointer"
                  >
                    {device.label}
                  </DropdownMenuItem>
                ))
              ) : (
                <DropdownMenuItem disabled>No microphones found</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex gap-2 absolute bottom-4 text-white">
          <button onClick={() => setMicOn((prev) => !prev)}>
            {micOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
          </button>
          <button onClick={() => setCameraOn((prev) => !prev)}>
            {cameraOn ? <Camera className="w-6 h-6" /> : <CameraOff className="w-6 h-6" />}
          </button>
        </div>
      </div>
      <div className="flex flex-col w-[30%] gap-2">
        <div className="h-96 overflow-y-auto bg-white/10 rounded-md p-2">
          {chatMessages.map((msg, index) => (
            <div key={index} className="text-white mb-2">
              <span className="font-bold">{msg.username}</span>: {msg.message}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Type a message..."
            className="bg-white/10 text-white"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSendMessage();
            }}
          />
          <Button onClick={handleSendMessage} className="bg-[rgb(150,113,255)] hover:bg-[rgb(170,133,255)]">
            Send
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Button
          onClick={handleRecordToggle}
          className={`${
            isRecording ? "bg-red-600 hover:bg-red-700" : "bg-white/10 hover:bg-[rgb(150,113,255)]"
          } text-white flex gap-2`}
        >
          <Video /> {isRecording ? "Stop Recording" : "Start Recording"}
        </Button>
        <Button
          onClick={handleCopyInviteLink}
          className="bg-white/10 text-white hover:bg-[rgb(150,113,255)] flex gap-2"
        >
          <LinkIcon /> Copy Invite Link
        </Button>
        <Button
          onClick={handleLeaveSession}
          className="bg-red-600 text-white hover:bg-red-700"
        >
          Leave Session
        </Button>
      </div>
    </div>
  );
};

export default PodcastUI;