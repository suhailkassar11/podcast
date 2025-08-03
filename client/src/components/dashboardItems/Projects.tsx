// import { useAuth } from "@/context/AuthContext";
// import proImage from "../../assets/proImg.webp";
// import { List, Plus, Search, SortDesc } from "lucide-react";
// import ProjectsCard from "./ProjectsCard";
// import { Link, NavLink } from "react-router-dom";


// const Projects = () => {
//   const {  projects, createProject,studioName } = useAuth();
//   return (
//     <>
//       {projects != null ? (
//         <div className="flex flex-col w-full">
//           <div className="flex text-white justify-between p-5">
//             <h2 className="text-2xl">Projects</h2>
//             <div className="flex gap-4 items-center text-white">
//               <Search size={20} className="cursor-pointer"/>
//               <SortDesc size={20} className="cursor-pointer"/>
//               <List size={20} className="cursor-pointer"/>
//               <button  onClick={createProject} className="text-white flex text-center gap-2 cursor-pointer hover:scale-105 duration-300 bg-violet-400 p-1 rounded-md">
//                 <Plus/><span className="text-xl">New</span>
//               </button>
//               <NavLink to={`/dashboard/${studioName}/projects/recently_deleted`} className="text-white flex text-center cursor-pointer hover:border-b-2  p-1 rounded-md">
//                 Recently Deleted
//               </NavLink>
//             </div>
//           </div>
//             <ProjectsCard/>
//         </div>
//       ) : (
//         <>
        
//         <div className="flex justify-center items-center w-full">
//           <div className="flex items-center justify-center flex-col gap-3">
//             <img src={proImage} alt="proImage" width={100} height={100} />
//             <h2 className="text-2xl text-white">
//               Your masterpiece from A to Z
//             </h2>
//             <span className="text-white/40">
//               Stay organized and keep all your episode assets in one spot for
//               easy access.
//             </span>
//             <button
//               onClick={createProject}
//               className="bg-violet-500 flex rounded-md text-white p-2 items-center gap-2 cursor-pointer hover:scale-105 duration-300"
//             >
//               <Plus /> <span className="text-xl">New Project</span>
//             </button>
//           </div>
//         </div></>
//       )}
//     </>
//   );
// };

// export default Projects;


import { useAuth } from "@/context/AuthContext";
import proImage from "../../assets/proImg.webp";
import { List, Plus, Search, SortDesc } from "lucide-react";
import ProjectsCard from "./ProjectsCard";
import { NavLink } from "react-router-dom";

const Projects = () => {
  const { projects, createProject, studioName } = useAuth();

  return (
    <>
      {projects && projects.length > 0 ? (
        <div className="flex flex-col w-full">
          <div className="flex text-white justify-between p-5">
            <h2 className="text-2xl">Projects</h2>
            <div className="flex gap-4 items-center text-white">
              <Search size={20} className="cursor-pointer hover:text-white/80 transition-colors" />
              <SortDesc size={20} className="cursor-pointer hover:text-white/80 transition-colors" />
              <List size={20} className="cursor-pointer hover:text-white/80 transition-colors" />
              <button
                onClick={createProject}
                className="flex items-center gap-2 bg-violet-400 text-white px-3 py-1 rounded-md hover:bg-violet-500 hover:scale-105 transition duration-300"
              >
                <Plus size={20} />
                <span className="text-lg">New</span>
              </button>
              <NavLink
                to={`/dashboard/${studioName}/projects/recently_deleted`}
                className="flex items-center gap-2 text-white px-3 py-1 rounded-md hover:bg-[rgb(32,32,32)] hover:scale-105 transition duration-300"
              >
                Recently Deleted
              </NavLink>
            </div>
          </div>
          <ProjectsCard />
        </div>
      ) : (
        <div className="flex justify-center items-center w-full min-h-[50vh]">
          <div className="flex flex-col items-center justify-center gap-4">
            <img src={proImage} alt="Project placeholder" width={100} height={100} />
            <h2 className="text-2xl text-white">Your masterpiece from A to Z</h2>
            <span className="text-white/40 text-center max-w-md">
              Stay organized and keep all your episode assets in one spot for easy access.
            </span>
            <div className="flex gap-4">
              <button
                onClick={createProject}
                className="flex items-center gap-2 bg-violet-500 text-white px-4 py-2 rounded-md hover:bg-violet-600 hover:scale-105 transition duration-300"
              >
                <Plus size={20} />
                <span className="text-lg">New Project</span>
              </button>
              <NavLink
                to={`/dashboard/${studioName}/projects/recently_deleted`}
                className="flex items-center gap-2 text-white px-4 py-2 rounded-md hover:bg-[rgb(32,32,32)]  duration-150"
              >
                Recently Deleted
              </NavLink>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Projects;