import axios, { AxiosError } from 'axios';
import React, { createContext, useContext, useState, useEffect, type ReactNode, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";

export interface User {
  id: number;
  email: string;
  username: string;
}

interface RemovedProjects {
  id: number;
  title: string;
  DeletedAt: Date;
}

interface Projects {
  id: number;
  title: string;
  created_at: Date;
}

interface StudioProps {
  ID:Number
  studio_name:String
  CreatedAt : Date
  DeletedAt:null
  UpdatedAt:Date
}

interface AuthContextType {
  user: User | null;
  studioName: string | null;
  projects: Projects[];
  removedProjects: RemovedProjects[];
  sessionCode: string | null; // Add sessionCode to context
  setSessionCode: (code: string | null) => void; // Add setter for sessionCode
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, username: string) => Promise<boolean>;
  googleLogin: () => void;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  createStudio: (studio_name: string) => Promise<void>;
  createProject: () => Promise<void>;
  removeProject: (projectId: number) => Promise<void>;
  permanentlyRemovedProject: (projectId: number) => Promise<void>;
  restoreProject: (projectId: number) => Promise<void>;
  renameProject: (projectId: number, title: string) => Promise<void>;
  createSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [studioName, setStudioName] = useState<string | null>(null);
  const [studio, setStudio] = useState<StudioProps>()
  const [projects, setProjects] = useState<Projects[]>([]);
  const [removedProjects, setRemovedProjects] = useState<RemovedProjects[]>([]);
  const [sessionCode, setSessionCode] = useState<string | null>(null); // Add sessionCode state
  const navigate = useNavigate();

  const apiBaseUrl = import.meta.env.VITE_URL || "http://localhost:8080";

  const checkAuthStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get<{ user: User }>(`${apiBaseUrl}/api/auth/me`, {
        withCredentials: true,
      });
      setUser(response.data.user);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const getMyStudio = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/myStudio`, {
        withCredentials: true,
      });
      setStudioName(response.data.studio.studio_name);
      setStudio(response.data.studio)
      console.log("id:", response.data.studio.ID)
      console.log("studio", response.data.studio)

      return response.data;
    } catch (error: any) {
      console.error("Error fetching studio:", error);
    }
  };

  const getProjects = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/projects`, {
        withCredentials: true,
      });
      setProjects(response.data.projects);

      return response.data;
    } catch (error: any) {
      console.error("Error fetching projects:", error);
    }
  };

  const getRemovedProjects = async () => {
    try {
      const response = await axios.get(`${apiBaseUrl}/projects/removedProjects`, {
        withCredentials: true,
      });
      setRemovedProjects(response.data.projects);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching removed projects:", error);
    }
  };

  useEffect(() => {
    checkAuthStatus();
    getMyStudio();
    getProjects();
  
    getRemovedProjects();
  }, []);



  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post<{ user: User }>(`${apiBaseUrl}/login`, { email, password }, {
        withCredentials: true,
      });
      if (response.data.user) {
        setUser(response.data.user);
        toast.success("Login successful");
        navigate('/dashboard/home');
        return true;
      }
      return false;
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string; error?: string }>;
      const errorMessage = axiosError.response?.data?.message || axiosError.response?.data?.error || 'Login failed. Please check credentials.';
      setError(errorMessage);
      toast.error(errorMessage);
      setUser(null);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, username: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await axios.post(`${apiBaseUrl}/signup`, { email, password, username }, {
        withCredentials: true,
      });
      toast.success("Account created successfully");
      navigate("/login");
      return true;
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string; error?: string }>;
      const errorMessage = axiosError.response?.data?.message || axiosError.response?.data?.error || 'Signup failed. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = () => {
    window.location.href = `${apiBaseUrl}/auth/google/login`;
  };

  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
      await axios.post(`${apiBaseUrl}/logout`, {}, {
        withCredentials: true,
      });
      setUser(null);
      setSessionCode(null); // Clear sessionCode on logout
      toast.success("Logged out successfully");
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string; error?: string }>;
      const errorMessage = axiosError.response?.data?.message || axiosError.response?.data?.error || 'Logout failed.';
      setError(errorMessage);
      toast.error(errorMessage);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const createStudio = async (studio_name: string) => {
    try {
      const response = await axios.post(`${apiBaseUrl}/studio/create`, { studio_name }, {
        withCredentials: true,
      });
      setStudioName(response.data.studio.studio_name);
      toast.success("Studio created successfully");
    } catch (error) {
      toast.error("Failed to create studio");
    }
  };

  const createProject = async () => {
    try {
      await axios.post(`${apiBaseUrl}/project/create`, null, {
        withCredentials: true,
      });
      toast.success("Project created successfully");
      await getProjects();
    } catch (error) {
      toast.error("Failed to create project");
    }
  };

  const removeProject = async (projectId: number) => {
    try {
      await axios.delete(`${apiBaseUrl}/project/remove/${projectId}`, {
        withCredentials: true,
      });
      toast.success("Project deleted successfully");
      await Promise.all([getProjects(), getRemovedProjects()]);
    } catch (error) {
      toast.error("Failed to delete project");
    }
  };

  const permanentlyRemovedProject = async (projectId: number) => {
    try {
      await axios.delete(`${apiBaseUrl}/project/removePermanently/${projectId}`, {
        withCredentials: true,
      });
      toast.success("Project permanently deleted");
      await getRemovedProjects();
    } catch (error) {
      toast.error("Failed to permanently delete project");
    }
  };

  const restoreProject = async (projectId: number) => {
    try {
      await axios.put(`${apiBaseUrl}/project/restore/${projectId}`, {}, {
        withCredentials: true,
      });
      toast.success("Project restored successfully");
      await Promise.all([getProjects(), getRemovedProjects()]);
    } catch (error) {
      toast.error("Failed to restore project");
    }
  };

  const renameProject = async (projectId: number, title: string) => {
    try {
      await axios.put(`${apiBaseUrl}/project/rename/${projectId}`, { title }, {
        withCredentials: true,
      });
      toast.success("Project renamed successfully");
      await getProjects();
    } catch (error) {
      toast.error("Failed to rename project");
    }
  };

  const createSession = async () => {
    try {
      setLoading(true);
      const response = await axios.get<{ session_code: string }>(
        `${apiBaseUrl}/session/create/${studio?.ID}`,
        { withCredentials: true }
      );
      setSessionCode(response.data.session_code); // Store sessionCode
      navigate(`/studio/${studioName}`, { state: { sessionCode: response.data.session_code } });
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string; error?: string }>;
      const errorMessage = axiosError.response?.data?.message || axiosError.response?.data?.error || 'Failed to create session';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };


  
  useEffect(()=>{
    console.log("no i am not done yet")
    if(studio?.ID){
      console.log("yeah i am done")
       createSession();
    }
  },[])
  return (
    <AuthContext.Provider
      value={{
        user,
        studioName,
        projects,
        removedProjects,
        sessionCode,
        setSessionCode,
        loading,
        error,
        login,
        signup,
        googleLogin,
        logout,
        checkAuthStatus,
        createStudio,
        createProject,
        removeProject,
        permanentlyRemovedProject,
        restoreProject,
        renameProject,
        createSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};