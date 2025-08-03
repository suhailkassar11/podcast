import { useAuth } from "@/context/AuthContext";
import RemovedProjectCards from "./RemovedProjectCards";
import { Link } from "react-router-dom";


const RemovedProjects = () => {
  const {  removedProjects} = useAuth();
  return (
    <>
      {removedProjects != null ? (
        <div className="flex flex-col w-full">
          <div className="flex text-white justify-between p-5">
            <h2 className="text-2xl">Recently Deleted Projects</h2>
            <div className="flex gap-4 items-center text-white">
            </div>
          </div>
            <RemovedProjectCards/>
        </div>
      ) : (
        <div className="flex justify-center items-center w-full">
       
          <div className="flex items-center justify-center flex-col gap-3">
            <h2 className="text-2xl text-white">
              No recently deleted Projects
            </h2>
          </div>
        </div>
      )}
    </>
  );
};

export default RemovedProjects;
