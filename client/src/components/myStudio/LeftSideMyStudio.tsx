// import { useState, useEffect, useRef } from "react";
// import { Button } from "../ui/button";
// import { useAuth } from "@/context/AuthContext";

// interface AudioDevice {
//   deviceId: string;
//   label: string;
//   kind: "audiooutput";
// }

// const LeftSideMyStudio = () => {
//   const { user } = useAuth();
//   const [selected, setSelected] = useState<"no-headphone" | "headphone" | null>(null);
//   const [devices, setDevices] = useState<AudioDevice[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const audioRef = useRef<HTMLAudioElement>(null);

//   // Fetch audio output devices and set default headphone state
//   useEffect(() => {
//     const fetchDevices = async () => {
//       try {
//         // Request audio permission to access device information
//         await navigator.mediaDevices.getUserMedia({ audio: true });
//         const deviceList = await navigator.mediaDevices.enumerateDevices();
//         const audioOutputs = deviceList
//           .filter((device) => device.kind === "audiooutput")
//           .map((device) => ({
//             deviceId: device.deviceId,
//             label: device.label || `Device ${device.deviceId.slice(0, 5)}`,
//             kind: device.kind as "audiooutput",
//           }));
//         setDevices(audioOutputs);
//         console.log("Audio output devices:", audioOutputs);

//         // Heuristic: Assume headphones if multiple audio outputs or label includes "headphone"
//         const hasHeadphones =
//           audioOutputs.length > 1 ||
//           audioOutputs.some((device) =>
//             device.label.toLowerCase().includes("headphone")
//           );
//         setSelected(hasHeadphones ? "headphone" : "no-headphone");

//         // Set default audio output (if supported)
//         if (audioOutputs.length > 0 && audioRef.current && "setSinkId" in audioRef.current) {
//           const defaultDevice = hasHeadphones
//             ? audioOutputs.find((device) =>
//                 device.label.toLowerCase().includes("headphone")
//               ) || audioOutputs[0]
//             : audioOutputs[0];
//           try {
//             await audioRef.current.setSinkId(defaultDevice.deviceId);
//             console.log("Default audio output set to:", defaultDevice.label);
//           } catch (err) {
//             console.error("Error setting default audio output:", err);
//           }
//         }
//       } catch (err) {
//         console.error("Error fetching audio devices:", err);
//         setError("Failed to access audio devices. Please grant microphone permissions.");
//         setSelected("no-headphone"); // Fallback
//       }
//     };

//     fetchDevices();
//   }, []);

//   // Handle headphone toggle
//   const handleButtonClick = async (option: "no-headphone" | "headphone") => {
//     setSelected(option);
//     if (audioRef.current && "setSinkId" in audioRef.current && devices.length > 0) {
//       try {
//         const targetDevice = option === "headphone"
//           ? devices.find((device) => device.label.toLowerCase().includes("headphone")) || devices[0]
//           : devices[0]; // Fallback to first device if no headphone-specific device
//         await audioRef.current.setSinkId(targetDevice.deviceId);
//         console.log(`Audio output set to: ${targetDevice.label}`);
//       } catch (err) {
//         console.error("Error setting audio output:", err);
//         setError("Failed to switch audio output device.");
//       }
//     }
//   };

//   return (
//     <div className="w-full h-full flex flex-col gap-3">
//       {/* Hidden audio element for setSinkId */}
//       <audio ref={audioRef} />
//       <h2 className="text-white/50">You're about to join myStudio</h2>
//       <span className="text-white text-2xl font-serif">
//         Let’s check your cam and mic
//       </span>
//       <input
//         type="text"
//         readOnly
//         value={user?.username || "Guest"}
//         className="text-white p-2 bg-white/10 rounded-md"
//       />
//       {error && <span className="text-red-400 text-sm">{error}</span>}
//       <div className="flex gap-2">
//         <Button
//           className={`${
//             selected === "no-headphone" ? "bg-[rgb(150,113,255)]" : "bg-white/10"
//           } text-white hover:bg-[rgb(150,113,255)] cursor-pointer`}
//           onClick={() => handleButtonClick("no-headphone")}
//         >
//           I am not using Headphone
//         </Button>
//         <Button
//           className={`${
//             selected === "headphone" ? "bg-[rgb(150,113,255)]" : "bg-white/10"
//           } text-white hover:bg-[rgb(150,113,255)] cursor-pointer`}
//           onClick={() => handleButtonClick("headphone")}
//         >
//           I am using Headphone
//         </Button>
//       </div>
//       <Button className="bg-[rgb(150,113,255)] hover:bg-[rgb(150,113,255)] cursor-pointer">
//         Join Studio
//       </Button>
//     </div>
//   );
// };

// export default LeftSideMyStudio;


import { useState, useEffect, useRef } from "react";
import { Button } from "../ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import axios from "axios";

interface AudioDevice {
  deviceId: string;
  label: string;
  kind: "audiooutput";
}

interface LeftSideMyStudioProps {
  sessionCode: string | null;
  setInSession: (inSession: boolean) => void;
  isWebSocketConnected: boolean;
}

const LeftSideMyStudio = ({ sessionCode, setInSession, isWebSocketConnected }: LeftSideMyStudioProps) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState<"no-headphone" | "headphone" | null>(null);
  const [devices, setDevices] = useState<AudioDevice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const apiBaseUrl = import.meta.env.VITE_URL || "http://localhost:8080";

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        const deviceList = await navigator.mediaDevices.enumerateDevices();
        const audioOutputs = deviceList
          .filter((device) => device.kind === "audiooutput")
          .map((device) => ({
            deviceId: device.deviceId,
            label: device.label || `Device ${device.deviceId.slice(0, 5)}`,
            kind: device.kind as "audiooutput",
          }));
        setDevices(audioOutputs);
        const hasHeadphones =
          audioOutputs.length > 1 ||
          audioOutputs.some((device) => device.label.toLowerCase().includes("headphone"));
        setSelected(hasHeadphones ? "headphone" : "no-headphone");
        if (audioOutputs.length > 0 && audioRef.current && "setSinkId" in audioRef.current) {
          const defaultDevice = hasHeadphones
            ? audioOutputs.find((device) => device.label.toLowerCase().includes("headphone")) || audioOutputs[0]
            : audioOutputs[0];
          await audioRef.current.setSinkId(defaultDevice.deviceId);
        }
      } catch (err) {
        console.error("Error fetching audio devices:", err);
        setError("Failed to access audio devices. Please grant microphone permissions.");
        setSelected("no-headphone");
      }
    };
    fetchDevices();
  }, []);

  const handleButtonClick = async (option: "no-headphone" | "headphone") => {
    setSelected(option);
    if (audioRef.current && "setSinkId" in audioRef.current && devices.length > 0) {
      try {
        const targetDevice = option === "headphone"
          ? devices.find((device) => device.label.toLowerCase().includes("headphone")) || devices[0]
          : devices[0];
        await audioRef.current.setSinkId(targetDevice.deviceId);
      } catch (err) {
        console.error("Error setting audio output:", err);
        setError("Failed to switch audio output device.");
      }
    }
  };

  const handleJoinStudio = async () => {
    if (!sessionCode) {
      toast.error("No session code available");
      return;
    }
    try {
      // Validate session
      // await axios.get(`${apiBaseUrl}/session/${sessionCode}`, { withCredentials: true });
      setInSession(true);
    } catch (error) {
      console.error("Error joining session:", error);
      toast.error("Failed to join session. Invalid or ended session.");
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-3">
      <audio ref={audioRef} />
      <h2 className="text-white/50">You're about to join myStudio</h2>
      <span className="text-white text-2xl font-serif">
        Let’s check your cam and mic
      </span>
      <input
        type="text"
        readOnly
        value={user?.username || "Guest"}
        className="text-white p-2 bg-white/10 rounded-md"
      />
      {error && <span className="text-red-400 text-sm">{error}</span>}
      <div className="flex gap-2">
        <Button
          className={`${
            selected === "no-headphone" ? "bg-[rgb(150,113,255)]" : "bg-white/10"
          } text-white hover:bg-[rgb(150,113,255)] cursor-pointer`}
          onClick={() => handleButtonClick("no-headphone")}
        >
          I am not using Headphone
        </Button>
        <Button
          className={`${
            selected === "headphone" ? "bg-[rgb(150,113,255)]" : "bg-white/10"
          } text-white hover:bg-[rgb(150,113,255)] cursor-pointer`}
          onClick={() => handleButtonClick("headphone")}
        >
          I am using Headphone
        </Button>
      </div>
      <Button
        onClick={handleJoinStudio}
        disabled={!isWebSocketConnected || !sessionCode}
        className={`bg-[rgb(150,113,255)] hover:bg-[rgb(170,133,255)] cursor-pointer ${
          !isWebSocketConnected || !sessionCode ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {isWebSocketConnected ? "Join Studio" : "Joining..."}
      </Button>
    </div>
  );
};

export default LeftSideMyStudio;