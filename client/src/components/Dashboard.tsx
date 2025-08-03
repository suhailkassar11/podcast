import { Outlet } from "react-router-dom"


const Dashboard = () => {

  return (
    <div className={`w-full h-full flex bg-black/90 p-2 rounded-tl-4xl`}>
      <Outlet/>
    </div>
  )
}

export default Dashboard
