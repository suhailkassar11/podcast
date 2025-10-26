import { useAuth } from "@/context/AuthContext";
import { useEffect, useRef, useState } from "react";

interface PodcastUIProps {
  wsRef: React.RefObject<WebSocket | null>;
}

const PodcastUI = ({ wsRef }: PodcastUIProps) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasRemoteStream, setHasRemoteStream] = useState(false);
  const { sessionCode } = useAuth();

  // Determine host/guest based on URL
  const urlParams = new URLSearchParams(window.location.search);
  const joinSessionCode = urlParams.get("session_code");
  const isHost = !joinSessionCode || joinSessionCode === sessionCode;

  const inviteLink = `${window.location.origin}/studio/join?session_code=${sessionCode}`;

  useEffect(() => {
    const initMediaAndConnection = async () => {
      try {
        console.log("[WebRTC] Initializing local media...");
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = streamRef.current;
        }

        console.log("[WebRTC] Creating peer connection...");
        peerConnectionRef.current = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
        });

        // Add local tracks
        streamRef.current.getTracks().forEach((track) => {
          peerConnectionRef.current!.addTrack(track, streamRef.current!);
        });

        // Handle remote tracks
        peerConnectionRef.current.ontrack = (event) => {
          console.log("[WebRTC] Remote track received:", event.streams[0]);
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0];
            setHasRemoteStream(true);
          }
        };

        // ICE candidates
        peerConnectionRef.current.onicecandidate = (event) => {
          if (event.candidate && wsRef.current) {
            console.log("[WebRTC] Sending ICE candidate:", event.candidate);
            wsRef.current.send(
              JSON.stringify({ type: "ice-candidate", candidate: event.candidate })
            );
          }
        };

        // Handle incoming WS messages
        const handleWSMessage = async (event: MessageEvent) => {
          const msg = JSON.parse(event.data);
          console.log("[WebSocket] Message received:", msg);

          switch (msg.type) {
            case "offer":
              if (!isHost) {
                console.log("[WebRTC] Guest received offer, creating answer...");
                await peerConnectionRef.current!.setRemoteDescription(
                  new RTCSessionDescription(msg.offer)
                );
                const answer = await peerConnectionRef.current!.createAnswer();
                await peerConnectionRef.current!.setLocalDescription(answer);
                wsRef.current?.send(JSON.stringify({ type: "answer", answer }));
              }
              break;

            case "answer":
              if (isHost) {
                console.log("[WebRTC] Host received answer, setting remote description...");
                await peerConnectionRef.current!.setRemoteDescription(
                  new RTCSessionDescription(msg.answer)
                );
              }
              break;

            case "ice-candidate":
              console.log("[WebRTC] Adding ICE candidate:", msg.candidate);
              await peerConnectionRef.current!.addIceCandidate(
                new RTCIceCandidate(msg.candidate)
              );
              break;
          }
        };

        wsRef.current?.addEventListener("message", handleWSMessage);

        // Host creates offer
        if (isHost) {
          console.log("[WebRTC] Host creating offer...");
          const offer = await peerConnectionRef.current.createOffer();
          await peerConnectionRef.current.setLocalDescription(offer);
          wsRef.current?.send(JSON.stringify({ type: "offer", offer }));
        }

        return () => {
          wsRef.current?.removeEventListener("message", handleWSMessage);
        };
      } catch (err) {
        console.error("[WebRTC] Error initializing media or connection:", err);
      }
    };

    initMediaAndConnection();

    return () => {
      console.log("[WebRTC] Cleaning up...");
      peerConnectionRef.current?.close();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [wsRef, isHost, sessionCode]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-1/2 h-[300px] bg-black rounded"
        />
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-1/2 h-[300px] bg-black rounded"
        />
      </div>
      {!hasRemoteStream && (
        <div>
          <p>Waiting for remote participant...</p>
          <p>
            Invite link:{" "}
            <a href={inviteLink} target="_blank" className="underline text-blue-500">
              {inviteLink}
            </a>
          </p>
        </div>
      )}
    </div>
  );
};

export default PodcastUI;
