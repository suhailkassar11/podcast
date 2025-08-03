import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom'; // Import Link and useNavigate
import google from '../../assets/google.png';
import { useAuth } from '../../context/AuthContext'; // Import useAuth

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, googleLogin, } = useAuth(); // Use the auth context
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await googleLogin();
    } catch (err) {
      console.error('Google login failed:', err);
    }
  };

  const formVariants = {
    hidden: { opacity: 0, x: 100 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    exit: { opacity: 0, x: -100, transition: { duration: 0.5, ease: 'easeIn' } },
  };

  const buttonVariants = {
    hover: { scale: 1.05, boxShadow: '0px 5px 15px rgba(0, 0, 0, 0.2)' },
    tap: { scale: 0.95 },
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
      <motion.div
        key="signin"
        variants={formVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md"
      >
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Sign In</h2>
        <form className="space-y-5" onSubmit={handleLogin}>
          <div>
            <label className="block text-gray-700 font-medium">Email</label>
            <input
              type="email"
              className="w-full p-3 border-b bg-gray-100 text-black outline-none focus:scale-105 duration-200 rounded-lg focus:outline-none focus:border-b-indigo-500"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 font-medium">Password</label>
            <input
              type="password"
              className="w-full p-3 border-b bg-gray-100 text-black outline-none focus:scale-105 duration-200 rounded-lg focus:outline-none focus:border-b-indigo-500"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
         
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            className="w-full bg-indigo-600 text-white p-3 rounded-lg hover:bg-indigo-700 transition duration-300"
            type="submit"
            // disabled={loading}
          >
            {/* {loading ? 'Signing In...' : 'Sign In'} */}
            Sign In
          </motion.button>
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            className="w-full flex items-center justify-center gap-3 bg-red-500 text-white p-3 rounded-lg hover:bg-red-600 transition duration-300"
            type="button" // Important: type="button" to prevent form submission
            onClick={handleGoogleLogin}
            // disabled={loading}
          >
            <img src={google} alt="google" height={20} width={20} />
            {/* <span>{loading ? 'Processing...' : 'Continue With Google'}</span> */}
            Continue With Google
          </motion.button>
        </form>
        <p className="text-center text-gray-600 mt-5">
          Don't have an account?{' '}
          <Link
            to="/signup" // Link to the SignUp page
            className="text-indigo-600 cursor-pointer hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;