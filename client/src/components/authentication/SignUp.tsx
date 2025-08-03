import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom'; // Import Link and useNavigate
import { useAuth } from '../../context/AuthContext'; // Import useAuth

const SignUp: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signup} = useAuth(); // Use the auth context


  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signup(email, password, username);

    } catch (err) {
      // Error is handled by the AuthContext
      console.error('SignUp failed:', err);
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500">
      <motion.div
        key="signup"
        variants={formVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md"
      >
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Sign Up</h2>
        <form className="space-y-5" onSubmit={handleSignUp}>
          <div>
            <label className="block text-gray-700 font-medium">Username</label>
            <input
              type="text"
              className="w-full p-3 border-b bg-gray-100 text-black outline-none focus:scale-105 duration-200 rounded-lg focus:outline-none focus:border-b-purple-500"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 font-medium">Email</label>
            <input
              type="email"
              className="w-full p-3 border-b bg-gray-100 text-black outline-none focus:scale-105 duration-200 rounded-lg focus:outline-none focus:border-b-purple-500"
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
              className="w-full p-3 border-b bg-gray-100 text-black outline-none focus:scale-105 duration-200 rounded-lg focus:outline-none focus:border-b-purple-500"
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
            className="w-full bg-purple-600 text-white p-3 rounded-lg hover:bg-purple-700 transition duration-300"
            type="submit"
            // disabled={loading}
          >
         SignUp
          </motion.button>
        </form>
        <p className="text-center text-gray-600 mt-5">
          Already have an account?{' '}
          <Link
            to="/login" // Link to the Login page
            className="text-indigo-600 cursor-pointer hover:underline"
          >
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default SignUp;
