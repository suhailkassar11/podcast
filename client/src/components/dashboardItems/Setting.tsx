import { useAuth } from "@/context/AuthContext"
import smile from "../../assets/smile.png"
const Setting = () => {
  const { user } = useAuth()
  return (
    <div className="flex gap-2 justify-center items-center w-full text-white">
      <div>
        left side
      </div>
      <div className="gap-4 flex flex-col">
        <h2 className="text-4xl font-bold font-serif text-white">Settings</h2>
        <div className="bg-[rgb(36,36,36)] w-[30rem] h-[30rem] rounded-xl p-4 gap-4 flex flex-col">
          <div className="gap-1 flex flex-col items-start">
            <h2 className="text-xl font-bold">profile</h2>
            <img src={smile} alt="smile" className="w-36 h-36" />
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-lg">Name</h2>
            <input type="text" readOnly value={user?.username} className="text-white outline-none border-none bg-black/20 px-3 py-1 rounded-lg text-lg" />
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-lg">Email</h2>
            <input type="text" readOnly value={user?.email} className="text-white/70 outline-none border-none bg-black/20 px-3 py-1 rounded-lg text-lg " />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Setting
