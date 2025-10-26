// import { Route, Routes } from "react-router-dom";
// import Login from "./components/authentication/Login";
// import SignUp from "./components/authentication/SignUp";
// import ProtectedRoute from "./components/ProtectedRoute"; // Import ProtectedRoute
// import Studio from "./components/Studio";
// import HeroSection from "./components/HeroSection";
// import Setting from "./components/dashboardItems/Setting";
// import Schedule from "./components/dashboardItems/Schedule";
// import Projects from "./components/dashboardItems/Projects";
// import Home from "./components/dashboardItems/Home";
// import { useAuth } from "./context/AuthContext";
// import MyStudio from "./components/myStudio/MyStudio";
// import RemovedProjects from "./components/dashboardItems/RemovedProjects";
// import ProjectDetails from "./components/dashboardItems/ProjectDetails";

// const App = () => {
//   const { studioName } = useAuth();
//   return (
//     <Routes>
//       {/* Protected Routes */}
//       <Route element={<ProtectedRoute />}>
//         <Route path="/dashboard" element={<Studio />}>
//           <Route index element={<Home />} />
//           <Route path="home" element={<Home />} />
//           <Route path={`${studioName}/projects/`} element={<Projects />} />
//           <Route path={`${studioName}/projects/:projectId`} element={<ProjectDetails />} />
//           <Route path={`${studioName}/projects/recently_deleted`} element={<RemovedProjects />} />

//           <Route path={`${studioName}/schedule`} element={<Schedule />} />
//           <Route path="setting" element={<Setting />} />
//         </Route>
//         <Route path={`studio/${studioName}`} element={<MyStudio/>} />
//       </Route>

//       {/* Public Routes */}
//       <Route path="/" element={<HeroSection />} />
//       <Route path="/login" element={<Login />} />
//       <Route path="/signup" element={<SignUp />} />
//     </Routes>
//   );
// };

// export default App;
import { Route, Routes } from "react-router-dom";
import Login from "./components/authentication/Login";
import SignUp from "./components/authentication/SignUp";
import ProtectedRoute from "./components/ProtectedRoute";
import Studio from "./components/Studio";
import HeroSection from "./components/HeroSection";
import Setting from "./components/dashboardItems/Setting";
import Schedule from "./components/dashboardItems/Schedule";
import Projects from "./components/dashboardItems/Projects";
import Home from "./components/dashboardItems/Home";
import MyStudio from "./components/myStudio/MyStudio";
import RemovedProjects from "./components/dashboardItems/RemovedProjects";
import ProjectDetails from "./components/dashboardItems/ProjectDetails";
import VideoScreen from "./components/myStudio/VideoScreen";

const App = () => {
  return (
    <Routes>
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Studio />}>
          <Route index element={<Home />} />
          <Route path="home" element={<Home />} />

          {/* Dynamic Studio Routes */}
          <Route path=":studioName/projects" element={<Projects />} />
          <Route path=":studioName/projects/:projectId" element={<ProjectDetails />} />
          <Route path=":studioName/projects/recently_deleted" element={<RemovedProjects />} />
          <Route path=":studioName/schedule" element={<Schedule />} />
          <Route path="setting" element={<Setting />} />
        </Route>

        {/* MyStudio */}
      </Route>
      <Route path="studio/:studioName" element={<MyStudio />}/>
      <Route path="studio/:studioName/room/:room" element={<VideoScreen/>}/>

      {/* Public Routes */}
      <Route path="/" element={<HeroSection />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
    </Routes>
  );
};

export default App;
