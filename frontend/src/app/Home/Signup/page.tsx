"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import DefaultLayout from "@/components/Home/DefaultLayoutLogin";
import axios from "axios";

interface RegistrationForm {
  first_name: string;
  last_name: string;
  middle_initial: string,
  ext_name: string,
  email: string;
  password: string;
  confirmPassword: string;
  role: "student" | "employee";
}

const SignUp: React.FC = () => {
  const [formData, setFormData] = useState<RegistrationForm>({
    first_name: "",
    last_name: "",
    middle_initial: "",
    ext_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "role" ? value as "student" | "employee" : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
  
    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      setMessage({ text: "❌ Passwords do not match", type: "error" });
      setLoading(false);
      return;
    }
  
    try {
      const response = await axios.post("http://localhost:4000/api/auth/register", {
        first_name: formData.first_name,
        last_name: formData.last_name,
        middle_initial: formData.middle_initial,
        ext_name: formData.ext_name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
  
      if (response.data.success) {
        setMessage({
          text: "✅ Registration successful! Redirecting to login...",
          type: "success",
        });
        
        // Clear form data
        setFormData({
          first_name: "",
          last_name: "",
          middle_initial: "",
          ext_name: "",
          email: "",
          password: "",
          confirmPassword: "",
          role: "student",
        });
  
        // Redirect after short delay
        setTimeout(() => {
          router.push("/Home/Signin?success=Registration+successful");
        }, 1500);
      } else {
        setMessage({
          text: `${response.data.message || "Registration failed"}`,
          type: "error",
        });
      }
    } catch (error) {
      console.error("Registration error:", error);
      const errorMessage = axios.isAxiosError(error) 
        ? error.response?.data?.message || "Registration failed"
        : "Registration failed";
      setMessage({ text: `${errorMessage}`, type: "error" });
    } finally {
      setLoading(false);
    }
  };
  return (
    <DefaultLayout>
      <div className="flex justify-center items-center min-h-screen">
        <div className="bg-white shadow-lg rounded-lg p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center mb-4">📝 Create Account for UEP Research Index</h2>

          {message && (
            <p className={`text-center p-2 mb-4 ${message.type === "success" ? "text-green-600" : "text-red-500"}`}>
              {message.text}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-medium">First Name</label>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                />
              </div>
              <div>
                <label className="block font-medium">Middle Initial</label>
                <input
                  type="text"
                  name="middle_initial"
                  value={formData.middle_initial}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                />
              </div>
              <div>
                <label className="block font-medium">Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                />
              </div>
              
              <div>
                <label className="block font-medium">Ext. Name</label>
                <input
                  type="text"
                  name="ext_name"
                  value={formData.ext_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
              />
            </div>

            <div>
              <label className="block font-medium">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                required
              >
                <option value="student">Student</option>
                <option value="employee">Employee</option>
              </select>
            </div>

            <div>
              <label className="block font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={0}
                  className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
                />
                <span
                  className="absolute right-4 top-4 cursor-pointer text-gray-500"
                  onClick={() => setShowPassword(prev => !prev)}
                >
                </span>
              </div>
            </div>

            <div>
              <label className="block font-medium">Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring focus:ring-blue-300"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50"
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          <p className="text-center mt-4">
            Already have an account?{" "}
            <Link href="/Home/Signin" className="text-blue-500 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default SignUp;
