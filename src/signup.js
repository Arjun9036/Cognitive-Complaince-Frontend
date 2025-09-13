import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import api from "./api"; // Axios instance

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Email/Password Signup
  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    const formData = new URLSearchParams();
    formData.append("email", email);
    formData.append("password", password);

    try {
        await api.post("/signup", formData, {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });
      
        // Auto login right after signup
        await api.post("/login", formData, {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          withCredentials: true,
        });
      
        navigate("/home");
    } catch (err) {
      let errorMessage = "Signup failed. Please try again.";
      if (err.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      }
      setError(errorMessage);
      console.error("Signup error:", err);
    }
  };

  // Google Signup/Login
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      await api.post(
        "/auth/google",
        { token: credentialResponse.credential },
        { withCredentials: true }
      );

      navigate("/home"); // ✅ session handled via cookie
    } catch (err) {
      console.error("Google signup error:", err);
      setError("Google signup failed. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-green-400 to-blue-500">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-96">
        <h2 className="text-2xl font-bold mb-4 text-center">Create an Account</h2>

        {error && <p className="text-red-500 text-center mb-2">{error}</p>}

        <form onSubmit={handleSignup} className="space-y-4">
          <input
            type="email"
            placeholder="Email address"
            className="w-full p-2 border rounded-lg"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full p-2 border rounded-lg"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-green-600 text-white p-2 rounded-lg hover:bg-green-700"
          >
            Sign Up
          </button>
        </form>

        <div className="my-4 text-center text-gray-500">OR</div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError("Google signup failed. Please try again.")}
          />
        </div>

        <p className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <span
            className="text-blue-600 cursor-pointer hover:underline"
            onClick={() => navigate("/")}
          >
            Log in
          </span>
        </p>
      </div>
    </div>
  );
}

export default Signup;
