import React from 'react'
import { Link, NavLink } from 'react-router-dom'
import  logoImage from '../../assets/logo.png'
import { ChevronLeftIcon } from 'lucide-react'
import { Hint } from '../Hint'

const MyStudioNavbar = () => {
  return (
   <nav className="flex items-center px-4 md:px-6 py-3 bg-[rgba(0,0,0,0.5)] backdrop-blur-md shadow-lg z-10">
      <Hint label='back to dashboard' side='right'>
        <NavLink to="/dashboard">
        <ChevronLeftIcon className='text-white' size={20}/>
      </NavLink>
      </Hint>
      <Link to="/" className='flex items-center gap-1 cursor-pointer'>
        <img src={logoImage} alt="VelvetWave Logo" className='h-10 w-10 object-contain rounded-full' />
        <span className='text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 hover:opacity-90 transition-opacity'>
          VELVETWAVE
        </span>
      </Link>
    </nav>
  )
}

export default MyStudioNavbar
