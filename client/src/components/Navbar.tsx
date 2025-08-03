import { Link } from 'react-router-dom'; // Import Link for navigation
import logoImage from "../assets/logo.png"; // Assuming this is your logo image

const Navbar = () => {
  return (
    <nav className='flex justify-between items-center px-4 md:px-6 py-3 bg-opacity-0 backdrop-blur-md shadow-lg '>
      {/* Logo and Brand Name */}
      <Link to="/" className='flex items-center gap-3  cursor-pointer'>
        <img src={logoImage} alt="VelvetWave Logo" className='h-10 w-10 object-contain rounded-full' />
        <span className='text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 hover:opacity-90 transition-opacity'>
          VELVETWAVE
        </span>
      </Link>

      {/* Navigation Links/Buttons */}
      <div className='flex items-center gap-4'>
        {/* Example: Add other links here if needed */}
        {/* <Link to="/features" className='text-gray-300 hover:text-white transition-colors'>Features</Link> */}
        
        <Link to="/login">
          <button
            className='px-5 py-2.5 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br text-white font-semibold rounded-lg shadow-md hover:shadow-lg focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 transition-all duration-150 ease-in-out transform hover:scale-105 cursor-pointer'
          >
            Sign In
          </button>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
