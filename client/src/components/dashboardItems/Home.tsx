import { Radio, Calendar} from 'lucide-react';
import video from "./../../assets/video.png"
import { useAuth } from '@/context/AuthContext';

const Home = () => {
  const {createSession}=useAuth()
  return (
    <div className='text-white p-8 w-full'>
      {/* Icons Section */}
      <div className='flex justify-around w-full items-center mb-10 p-6 '>
        <button onClick={()=>createSession()} className='flex flex-col items-center cursor-pointer'>
          <img src={video} alt="record" className='h-14 w-14 bg-red-200 hover:bg-red-400 items-center justify-center flex rounded-full text-center p-2'  />
          <span className='text-sm font-medium'>Record</span>
        </button>
        <div className='flex flex-col items-center cursor-pointer'>
          <Radio size={48} className='mb-2 bg-[rgb(25,25,25)] p-3 hover:bg-[rgb(36,36,36)] rounded-full' />
          <span className='text-sm font-medium'>Go Live</span>
        </div>
        <div className='flex flex-col items-center cursor-pointer '>
          <Calendar size={48} className='mb-2 bg-[rgb(25,25,25)] p-3 hover:bg-[rgb(36,36,36)] rounded-full' />
          <span className='text-sm font-medium'>Plan</span>
        </div>
      </div>
    </div>
  );
};

export default Home;
