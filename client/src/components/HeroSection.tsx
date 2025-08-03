import React, { useCallback } from 'react';
import Navbar from "./Navbar";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim"; // or loadFull, loadBasic, etc.
import type { Engine } from "tsparticles-engine";


const ParticlesContainer: React.FC = () => {
  const particlesInit = useCallback(async (engine: Engine) => {
    console.log(engine);
    // You can initiate the tsParticles instance (engine) here, adding custom shapes or presets
    // This loads the slim preset, but you can load others like "full"
    await loadSlim(engine);
  }, []);

  const particlesLoaded = useCallback(async (container: any | undefined) => {
    await console.log(container);
  }, []);

  return (
    <Particles
      id="tsparticles"
      init={particlesInit}
      loaded={particlesLoaded}
      options={{
        background: {
          color: {
            value: "#0d1117", // A dark background, similar to GitHub's dark mode
          },
        },
        fpsLimit: 60,
        interactivity: {
          events: {
            onClick: {
              enable: true,
              mode: "push",
            },
            onHover: {
              enable: true,
              mode: "repulse",
            },
          },
          modes: {
            push: {
              quantity: 4,
            },
            repulse: {
              distance: 150,
              duration: 0.4,
            },
          },
        },
        particles: {
          color: {
            value: "#ffffff",
          },
          links: {
            color: "#ffffff",
            distance: 150,
            enable: true,
            opacity: 0.5,
            width: 1,
          },
          collisions: {
            enable: true,
          },
          move: {
            direction: "none",
            enable: true,
            outModes: {
              default: "bounce",
            },
            random: false,
            speed: 1,
            straight: false,
          },
          number: {
            density: {
              enable: true,
              area: 800,
            },
            value: 80,
          },
          opacity: {
            value: 0.5,
          },
          shape: {
            type: "circle",
          },
          size: {
            value: { min: 1, max: 5 },
          },
        },
        detectRetina: true,
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0, // Ensure particles are in the background
      }}
    />
  );
};


// Placeholder icons - replace with actual SVGs or an icon library like Heroicons or FontAwesome
const VideoCallIcon = () => <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zm14.553 1.106A1 1 0 0016 7.999V12a1 1 0 00.447.832l3 2A1 1 0 0021 14V6a1 1 0 00-1.553-.894l-3 2z"></path></svg>;
const PodcastIcon = () => <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 11a1 1 0 10-2 0 5 5 0 01-5 5 5 5 0 01-5-5 1 1 0 10-2 0 7.001 7.001 0 006 6.93V19a1 1 0 102 0v-2.07z" clipRule="evenodd"></path></svg>;
const LiveStreamIcon = () => <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>;

const DashboardSectionCard: React.FC<{ title: string; description: string; icon: React.ReactNode; ctaText: string; onCtaClick?: () => void }> = ({ title, description, icon, ctaText, onCtaClick }) => {
  return (
    <div className="bg-gray-800 bg-opacity-70 p-6 rounded-xl shadow-xl hover:shadow-2xl transition-shadow duration-300 transform hover:-translate-y-1">
      <div className="flex items-center mb-4 text-purple-400">
        {icon}
        <h3 className="ml-3 text-2xl font-semibold text-white">{title}</h3>
      </div>
      <p className="text-gray-300 mb-6">{description}</p>
      <button
        onClick={onCtaClick}
        className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 hover:bg-gradient-to-br text-white font-semibold rounded-lg shadow-md hover:shadow-lg focus:ring-4 focus:outline-none focus:ring-pink-300 dark:focus:ring-pink-800 transition-all duration-150 ease-in-out"
      >
        {ctaText}
      </button>
    </div>
  );
};

const HeroSection = () => {
  // const { user } = useAuth(); // Uncomment if you need user data

  return (
    <div className='relative w-full min-h-screen overflow-hidden text-white'> {/* Changed min-h-full to min-h-screen */}
      <ParticlesContainer />
      <div className='relative z-10 flex flex-col h-full'> {/* Ensure content takes height */}
        <Navbar/>
        
        <main className="flex-grow p-6 md:p-10"> {/* Added padding */}
          <div className="mb-10 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-red-500">
              Welcome to Your VelvetWave Dashboard
            </h1>
            <p className="text-lg text-gray-300">Manage your video calls, podcasts, and live streams all in one place.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <DashboardSectionCard
              title="Video Calls"
              description="Start instant video calls or schedule meetings with ease. Crystal clear quality for seamless collaboration."
              icon={<VideoCallIcon />}
              ctaText="Start a New Call"
              onCtaClick={() => console.log("Start Video Call clicked")}
            />
            <DashboardSectionCard
              title="Podcasts"
              description="Record, edit, and publish your podcasts. Reach your audience with our integrated hosting and distribution tools."
              icon={<PodcastIcon />}
              ctaText="Manage Podcasts"
              onCtaClick={() => console.log("Manage Podcasts clicked")}
            />
            <DashboardSectionCard
              title="Live Streams"
              description="Go live to your audience with our robust streaming platform. Engage with viewers in real-time."
              icon={<LiveStreamIcon />}
              ctaText="Go Live Now"
              onCtaClick={() => console.log("Go Live Now clicked")}
            />
          </div>

          {/* You can add more sections here, e.g., recent activity, upcoming schedule, stats */}
          <div className="mt-12 p-6 bg-gray-800 bg-opacity-50 rounded-lg shadow-lg">
            <h2 className="text-2xl font-semibold mb-4">Quick Stats</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-3xl font-bold text-purple-400">12</p>
                <p className="text-gray-400">Active Streams</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-pink-500">150</p>
                <p className="text-gray-400">Podcast Episodes</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-red-500">2.3k</p>
                <p className="text-gray-400">Total Viewers</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-blue-500">5</p>
                <p className="text-gray-400">Scheduled Calls</p>
              </div>
            </div>
          </div>
        </main>

        <footer className="text-center p-6 mt-auto bg-gray-900 bg-opacity-30">
          <p className="text-gray-400">&copy; {new Date().getFullYear()} VelvetWave. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default HeroSection;
