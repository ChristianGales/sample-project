"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import DefaultLayout from "@/components/Home/DefaultLayoutLogin";
import axios from "axios";
import { useAuth } from "@/utils/AuthContext";

interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

interface LoginResponse {
  message: string;
  user: User;
}

const SignIn: React.FC = () => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const {login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const successMessage = searchParams?.get("success") || "";
    const errorMessage = searchParams?.get("error") || "";

    if (successMessage) setMessage(`✅ ${successMessage}`);
    if (errorMessage) setMessage(`❌ ${errorMessage}`);
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Basic client-side validation
    if (!credentials.email || !credentials.password) {
      setMessage("❌ Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post<LoginResponse>(
        "http://localhost:4000/api/auth/login",
        {
          email: credentials.email.trim(),
          password: credentials.password
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          validateStatus: (status) => status < 500, // Don't throw for 4xx errors
        }
      );

      if (response.status === 200 && response.data.message === "Login successful!") {
        const { user } = response.data;

        login(`${user.id}`,"token","2024-2025", "1",`${user.role}`)
       
        let redirectPath = "/Home/Profile"; 
        if (user.role === "superadmin") redirectPath = "/Home/ReviewArticles";
        if (user.role === "employee") redirectPath = "/Home/Profile";
        
        router.push(redirectPath);
      } else {
        setMessage(`❌ ${response.data.message || "Invalid credentials"}`);
      }
    } catch (error) {
      console.error("Login error:", error);
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          setMessage("❌ Invalid email or password");
        } else {
          setMessage(`❌ ${error.response?.data?.message || "Login failed. Please try again."}`);
        }
      } else {
        setMessage("❌ An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center mb-4">🔐 Sign in to UEP Research Index</h2>

          {message && (
            <p className={`text-center p-2 mb-4 ${message.startsWith("✅") ? "text-green-600" : "text-red-500"}`}>
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-medium">Email</label>
              <input
                type="email"
                name="email"
                value={credentials.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={credentials.password}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                  placeholder="Enter your password"
                />
                <span
                  className="absolute right-4 top-4 cursor-pointer text-gray-500"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaRegEye size={20} /> : <FaRegEyeSlash size={20} />}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Logging in...
                </span>
              ) : "Login"}
            </button>
          </form>

          <p className="text-center mt-4">
            Dont have an account?{" "}
            <Link href="/Home/Signup" className="text-blue-500 hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default SignIn;
