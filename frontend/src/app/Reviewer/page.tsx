"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import DefaultLayout from "@/components/Home/DefaultLayoutLogin";
import { useAuth } from "@/utils/AuthContext";

const ReviewerLogin: React.FC = () => {
  const [credentials, setCredentials] = useState({ 
    username: "", 
    password: "" 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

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

    if (!credentials.username || !credentials.password) {
      setMessage("❌ Please fill in all fields");
      setLoading(false);
      return;
    }

    window.setTimeout(() => {
      login("demo-reviewer", "demo-token", "2024-2025", "1", "evaluator");
      setLoading(false);
      router.push("/Reviewer/dashboard");
    }, 300);
  };

  return (
    <DefaultLayout>
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center mb-4">🔐 Reviewer Login</h2>

          {message && (
            <p className={`text-center p-2 mb-4 ${message.startsWith("✅") ? "text-green-600" : "text-red-500"}`}>
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-medium">Username</label>
              <input
                type="text"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                placeholder="Enter your username"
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

          <div className="text-center mt-4 space-y-2">
            <p>
              <Link href="/reviewer/forgot-password" className="text-blue-500 hover:underline">
                Forgot password?
              </Link>
            </p>
            <p className="text-sm text-gray-500">
              Contact admin if you do not have an account
            </p>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default ReviewerLogin;
