import { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, ChevronDown, Mic, MicOff, Volume2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface MediaDevice {
  deviceId: string;
  label: string;
  kind: "videoinput" | "audioinput" | "audiooutput";
}

const RightSideMyStudio = () => {
  const [micOn, setMicOn] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [devices, setDevices] = useState<MediaDevice[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>("");
  const [selectedMic, setSelectedMic] = useState<string>("");
  const [selectedSpeaker, setSelectedSpeaker] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Fetch available media devices
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        // Request permission to access media devices
        await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
        const deviceList = await navigator.mediaDevices.enumerateDevices();
        const formattedDevices = deviceList.map((device) => ({
          deviceId: device.deviceId,
          label: device.label || `Device ${device.deviceId.slice(0, 5)}`,
          kind: device.kind as "videoinput" | "audioinput" | "audiooutput",
        }));
    
        setDevices(formattedDevices);

        // Set default devices
        const defaultCamera = formattedDevices.find((d) => d.kind === "videoinput");
        const defaultMic = formattedDevices.find((d) => d.kind === "audioinput");
        const defaultSpeaker = formattedDevices.find((d) => d.kind === "audiooutput");
        if (defaultCamera) setSelectedCamera(defaultCamera.deviceId);
        if (defaultMic) setSelectedMic(defaultMic.deviceId);
        if (defaultSpeaker) setSelectedSpeaker(defaultSpeaker.deviceId);
      } catch (err) {
        console.error("Error fetching media devices:", err);
        setError("Failed to access media devices. Please grant camera and microphone permissions.");
      }
    };

    fetchDevices();
  }, []);

  // Handle camera toggle
  useEffect(() => {
    const startCamera = async () => {
      if (cameraOn && videoRef.current) {
        try {
          // Stop any existing stream
          if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
          }

          // Start new stream
          const stream = await navigator.mediaDevices.getUserMedia({
            video: selectedCamera ? { deviceId: { exact: selectedCamera } } : true,
          });
          streamRef.current = stream;
          videoRef.current.srcObject = stream;
          setError(null);
        } catch (err) {
          console.error("Error accessing camera:", err);
          setError("Failed to access camera. Please check permissions or device availability.");
          setCameraOn(false);
        }
      } else if (!cameraOn && streamRef.current) {
        // Stop stream when camera is turned off
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
      }
    };

    startCamera();

    // Cleanup on unmount
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [cameraOn, selectedCamera]);

  // Filter devices by kind
  const cameras = devices.filter((device) => device.kind === "videoinput");
  const microphones = devices.filter((device) => device.kind === "audioinput");
  const speakers = devices.filter((device) => device.kind === "audiooutput");

  // Toggle mic and camera
  const toggleMic = () => setMicOn((prev) => !prev);
  const toggleCamera = () => setCameraOn((prev) => !prev);

  // Handle device selection
  const handleSelectCamera = (deviceId: string) => {
    setSelectedCamera(deviceId);
    console.log("Selected camera:", deviceId);
  };
  const handleSelectMic = (deviceId: string) => {
    setSelectedMic(deviceId);
    console.log("Selected microphone:", deviceId);
  };
  const handleSelectSpeaker = (deviceId: string) => {
    setSelectedSpeaker(deviceId);
    console.log("Selected speaker:", deviceId);
  };

  return (
    <div className="flex bg-white/5 rounded-xl w-full p-3 h-full">
      <div className="flex flex-col justify-center  gap-3 w-full">
        {/* Camera Window */}
        <div className="bg-white/10 flex flex-col h-fit rounded-md items-center justify-center">
          {cameraOn ? (
            <div className="flex flex-col items-center gap-2 w-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-70 rounded-md bg-black object-cover"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 w-full">
              <div className="bg-black w-full h-70 rounded-md flex items-center justify-center">
                <span className="text-white text-lg">Camera is off</span>
              </div>
            </div>
          )}
          {error && <span className="text-red-400 text-sm mt-2">{error}</span>}
          <div className="flex gap-2 mt-2 absolute pt-36 text-white">
            <button
              onClick={toggleMic}
            >
              {micOn?<Mic className="w-6 h-6" />:<MicOff className="w-6 h-6"/>}
            </button>
            <button
              onClick={toggleCamera}
            >
             {cameraOn?<Camera className="w-6 h-6" />:<CameraOff className="w-6 h-6"/>}
            </button>
          </div>
        </div>

        {/* Device Dropdowns */}
        <div className="flex flex-col gap-2">
          {/* Camera Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="bg-white/10 text-white p-2 justify-between rounded-md flex items-center gap-2 hover:bg-white/15">
            <div className="gap-3 items-center flex">
                {cameraOn?<Camera/>:<CameraOff/>}
             <span> {selectedCamera
                ? cameras.find((cam) => cam.deviceId === selectedCamera)?.label ||
                  "Select Camera"
                : "Select Camera"}</span>
            </div>
            <ChevronDown/>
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

          {/* Microphone Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="bg-white/10 text-white p-2 flex justify-between items-center rounded-md hover:bg-white/15">
              <div className="flex gap-3 items-center">
                {micOn?<Mic/>:<MicOff/>}
              {selectedMic
                ? microphones.find((mic) => mic.deviceId === selectedMic)?.label ||
                  "Select Microphone"
                : "Select Microphone"}
              </div>
              <ChevronDown/>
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

          {/* Speaker Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="bg-white/10 flex justify-between items-center text-white p-2 rounded-md hover:bg-white/15">
              <div className="flex items-center gap-3 ">
                <Volume2/>
                {selectedSpeaker
                ? speakers.find((spk) => spk.deviceId === selectedSpeaker)?.label ||
                  "Select Speaker"
                : "Select Speaker"}
              </div>
              <ChevronDown/>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-black text-xl text-white border-none">
              {speakers.length > 0 ? (
                speakers.map((device) => (
                  <DropdownMenuItem
                    key={device.deviceId}
                    onClick={() => handleSelectSpeaker(device.deviceId)}
                    className="hover:bg-gray-700 cursor-pointer"
                  >
                    {device.label}
                  </DropdownMenuItem>
                ))
              ) : (
                <DropdownMenuItem disabled>No speakers found</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};

export default RightSideMyStudio;