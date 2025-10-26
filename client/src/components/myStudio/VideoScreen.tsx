// import { useCallback, useEffect, useRef, useState } from "react";
// import { useSocket } from "../../context/ws";
// import peer from "./../peer";

// interface JoinedMessageProps {
//   type: string;
//   email: string;
//   socketId: string;
// }
// interface IncomingCallProps {
//   type: string;
//   peerSocketId: string;
//   offer: RTCSessionDescription;
// }
// interface AcceptedCallProps {
//   type: string;
//   peerSocketId: string;
//   answer: RTCSessionDescription;
// }



// const VideoScreen = () => {
//   const { socket } = useSocket();
//   const [peerSocketId, setPeerSocketId] = useState("");
//   const [myStream, setMyStream] = useState<MediaStream | null>(null);

//   const myVideoRef = useRef<HTMLVideoElement>(null);
//   const remoteVideoRef = useRef<HTMLVideoElement>(null);



//   useEffect(()=>{
//   const initLocalVideo=async()=>{
//      const stream = await navigator.mediaDevices.getUserMedia({
//       video: true,
//       audio: true,
//     });
//     setMyStream(stream);

//     // show local video
//     if (myVideoRef.current) {
//       myVideoRef.current.srcObject = stream;
//     }
//   }
//   initLocalVideo()
// },[])

//   // ✅ 1. handle incoming call
//   const handleIncomingCall = async (data: IncomingCallProps) => {
//     setPeerSocketId(data.peerSocketId);
//     console.log("Incoming call:", data);

//     const stream = await navigator.mediaDevices.getUserMedia({
//       video: true,
//       audio: true,
//     });
//     setMyStream(stream);

//     // show local video
//     if (myVideoRef.current) {
//       myVideoRef.current.srcObject = stream;
//     }

//     // add stream to peer
//     peer.addStream(stream);

//     // remote video
//     peer.onTrack((event) => {
//       if (remoteVideoRef.current) {
//         remoteVideoRef.current.srcObject = event.streams[0];
//       }
//     });

//     const answer = await peer.getAnswer(data.offer);
//     socket?.send(
//       JSON.stringify({
//         type: "callAccepted",
//         peerSocketId: data.peerSocketId,
//         answer: answer,
//       })
//     );
//   };

//   // ✅ 2. handle when peer accepts call
//   const handleAcceptedCall = useCallback(async (data: AcceptedCallProps) => {
//     await peer.setLocalDescription(data.answer);
//     console.log("Call accepted:", data);
//   }, []);

//   // ✅ 3. handle when someone joins
//   const handleJoinedRoom = useCallback((data: JoinedMessageProps) => {
//     if (!data.email || !data.socketId) return;
//     setPeerSocketId(data.socketId);
//     console.log("Joined:", data.email, data.socketId);
//   }, []);

//   // ✅ 4. listen to websocket messages
//   useEffect(() => {
//     if (!socket) return;

//     socket.onmessage = (event: MessageEvent) => {
//       try {
//         const data = JSON.parse(event.data);
//         console.log("Received:", data);

//         if (data.type === "joined") handleJoinedRoom(data);
//         if (data.type === "incomingCall") handleIncomingCall(data);
//         if (data.type === "callAccepted") handleAcceptedCall(data);
//       } catch (err) {
//         console.error("Invalid message:", event.data);
//       }
//     };

//     return () => {
//       socket.onmessage = null;
//     };
//   }, [socket, handleJoinedRoom, handleAcceptedCall]);

//   // ✅ 5. handle call logic (moved outside useEffect)
//   const handleCall = useCallback(async () => {
//     const stream = await navigator.mediaDevices.getUserMedia({
//       video: true,
//       audio: true,
//     });
//     setMyStream(stream);

//     if (myVideoRef.current) {
//       myVideoRef.current.srcObject = stream;
//     }

//     peer.addStream(stream);

//     peer.onTrack((event) => {
//       if (remoteVideoRef.current) {
//         remoteVideoRef.current.srcObject = event.streams[0];
//       }
//     });

//     const offer = await peer.getOffer();
//     socket?.send(
//       JSON.stringify({ type: "call", peerSocketId: peerSocketId, offer })
//     );
//   }, [peerSocketId, socket]);

//   // ✅ 6. Automatically start call when component mounts
//   useEffect(() => {
//     if (peerSocketId) {
//       handleCall();
//     }
//   }, [peerSocketId, handleCall]);

//   // ✅ 7. UI
//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
//       <h2 className="text-2xl font-bold text-gray-800 mb-6">Video Call</h2>

    
//         <div className="w-full max-w-4xl bg-white shadow-lg rounded-xl p-6">
//           {/* No button anymore */}
//           <div className="text-center text-green-600 mb-4 font-medium">
//             Call started automatically
//           </div>

//           <div className="grid grid-cols-2 gap-4">
//             <div className="relative bg-black rounded-lg overflow-hidden shadow">
//               <video
//                 ref={myVideoRef}
//                 autoPlay
//                 playsInline
//                 muted
//                 className="w-full h-64 object-cover"
//               />
//               <span className="absolute bottom-2 left-2 text-sm bg-black/60 text-white px-2 py-1 rounded">
//                 You
//               </span>
//             </div>

//             {peerSocketId?(<div className="relative bg-black rounded-lg overflow-hidden shadow">
//               <video
//                 ref={remoteVideoRef}
//                 autoPlay
//                 playsInline
//                 className="w-full h-64 object-cover"
//               />
//               <span className="absolute bottom-2 left-2 text-sm bg-black/60 text-white px-2 py-1 rounded">
//                 Remote
//               </span>
//             </div>):(
//               <div className="relative bg-black text-white rounded-lg overflow-hidden shadow">
//                   waiting for user
//               </div>
//             )}
//           </div>
//         </div>
//     </div>
//   );
// };

// export default VideoScreen;


import { useCallback, useEffect, useRef, useState } from "react";
import { useSocket } from "../../context/ws";
import peer from "./../peer";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  MonitorUp,
  Users,
} from "lucide-react";

interface JoinedMessageProps {
  type: string;
  email: string;
  socketId: string;
}
interface IncomingCallProps {
  type: string;
  peerSocketId: string;
  offer: RTCSessionDescription;
}
interface AcceptedCallProps {
  type: string;
  peerSocketId: string;
  answer: RTCSessionDescription;
}

const VideoScreen = () => {
  const { socket } = useSocket();
  const [peerSocketId, setPeerSocketId] = useState("");
  const [myStream, setMyStream] = useState<MediaStream | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);

  const myVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // --------------------- INIT LOCAL VIDEO ---------------------
  useEffect(() => {
    const initLocalVideo = async () => {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setMyStream(stream);
      if (myVideoRef.current) myVideoRef.current.srcObject = stream;
    };
    initLocalVideo();
  }, []);

  // --------------------- HANDLERS ---------------------
  const handleIncomingCall = async (data: IncomingCallProps) => {
    setPeerSocketId(data.peerSocketId);

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    setMyStream(stream);
    if (myVideoRef.current) myVideoRef.current.srcObject = stream;

    peer.addStream(stream);
    peer.onTrack((event) => {
      if (remoteVideoRef.current)
        remoteVideoRef.current.srcObject = event.streams[0];
    });

    const answer = await peer.getAnswer(data.offer);
    socket?.send(
      JSON.stringify({
        type: "callAccepted",
        peerSocketId: data.peerSocketId,
        answer: answer,
      })
    );
  };

  const handleAcceptedCall = useCallback(async (data: AcceptedCallProps) => {
    await peer.setLocalDescription(data.answer);
  }, []);

  const handleJoinedRoom = useCallback((data: JoinedMessageProps) => {
    if (!data.email || !data.socketId) return;
    setPeerSocketId(data.socketId);
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "joined") handleJoinedRoom(data);
        if (data.type === "incomingCall") handleIncomingCall(data);
        if (data.type === "callAccepted") handleAcceptedCall(data);
      } catch {
        console.error("Invalid message:", event.data);
      }
    };
    return () => {
      socket.onmessage = null;
    };
  }, [socket, handleJoinedRoom, handleAcceptedCall]);

  const handleCall = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    setMyStream(stream);
    if (myVideoRef.current) myVideoRef.current.srcObject = stream;

    peer.addStream(stream);
    peer.onTrack((event) => {
      if (remoteVideoRef.current)
        remoteVideoRef.current.srcObject = event.streams[0];
    });

    const offer = await peer.getOffer();
    socket?.send(
      JSON.stringify({ type: "call", peerSocketId: peerSocketId, offer })
    );
  }, [peerSocketId, socket]);

  useEffect(() => {
    if (peerSocketId) handleCall();
  }, [peerSocketId, handleCall]);

  // --------------------- CONTROL FUNCTIONS ---------------------
  const toggleMic = () => {
    if (!myStream) return;
    const audioTrack = myStream.getAudioTracks()[0];
    audioTrack.enabled = !audioTrack.enabled;
    setMicOn(audioTrack.enabled);
  };

  const toggleCam = () => {
    if (!myStream) return;
    const videoTrack = myStream.getVideoTracks()[0];
    videoTrack.enabled = !videoTrack.enabled;
    setCamOn(videoTrack.enabled);
  };

  const handleScreenShare = async () => {
    if (screenSharing) {
      const camStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      const sender = peer.peer
        ?.getSenders()
        .find((s) => s.track?.kind === "video");
      if (sender && camStream.getVideoTracks()[0])
        sender.replaceTrack(camStream.getVideoTracks()[0]);
      setScreenSharing(false);
      setMyStream(camStream);
      if (myVideoRef.current) myVideoRef.current.srcObject = camStream;
    } else {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      const sender = peer.peer
        ?.getSenders()
        .find((s) => s.track?.kind === "video");
      if (sender && screenStream.getVideoTracks()[0])
        sender.replaceTrack(screenStream.getVideoTracks()[0]);
      setScreenSharing(true);
      setMyStream(screenStream);
      if (myVideoRef.current) myVideoRef.current.srcObject = screenStream;
    }
  };

  const leaveCall = () => {
    myStream?.getTracks().forEach((t) => t.stop());
    // peer.closeConnection();
    window.location.reload();
  };

  // --------------------- UI ---------------------
  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-800">
        <div className="text-lg font-semibold">My Studio</div>
        <button className="text-sm bg-gray-700 px-3 py-1 rounded">
          Invite Guest
        </button>
      </div>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Video area */}
        <div className="flex flex-1 items-center justify-center gap-4 p-6">
          {/* Local */}
          <div className="relative bg-black rounded-xl overflow-hidden w-1/2 h-[70vh]">
            <video
              ref={myVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded text-sm">
              You
            </span>
          </div>

          {/* Remote */}
          <div className="relative bg-black rounded-xl overflow-hidden w-1/2 h-[70vh]">
            {peerSocketId ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                Waiting for guest...
              </div>
            )}
            <span className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded text-sm">
              Remote
            </span>
          </div>
        </div>

        {/* Side panel placeholder */}
        <div className="w-64 border-l border-gray-800 p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-3 text-gray-300">
            <Users size={18} /> <span>People</span>
          </div>
          <div className="flex-1 text-sm text-gray-400">
            <p>Sam (Host)</p>
            {peerSocketId && <p>Guest</p>}
          </div>
        </div>
      </div>

      {/* Control bar */}
      <div className="flex justify-center gap-6 py-4 border-t border-gray-800">
        <button
          onClick={toggleMic}
          className="bg-gray-700 hover:bg-gray-600 p-3 rounded-full"
        >
          {micOn ? <Mic /> : <MicOff className="text-red-500" />}
        </button>
        <button
          onClick={toggleCam}
          className="bg-gray-700 hover:bg-gray-600 p-3 rounded-full"
        >
          {camOn ? <Video /> : <VideoOff className="text-red-500" />}
        </button>
        <button
          onClick={handleScreenShare}
          className={`bg-gray-700 hover:bg-gray-600 p-3 rounded-full ${
            screenSharing ? "text-green-400" : ""
          }`}
        >
          <MonitorUp />
        </button>
        <button
          onClick={leaveCall}
          className="bg-red-600 hover:bg-red-700 p-3 rounded-full"
        >
          <PhoneOff />
        </button>
      </div>
    </div>
  );
};

export default VideoScreen;
