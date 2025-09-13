// home.js (Correct with a minor improvement)

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import api from "./api";

function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // ✅ This is correct. It sends the auth cookie with the request.
        const res = await api.get("/me", { withCredentials: true });
        setUser(res.data);
      } catch (err) {
        console.error("Not authenticated:", err);
        navigate("/"); // Redirect to login if fetching user fails
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.post("/logout", {}, { withCredentials: true });
    } catch (err) {
      console.warn("Logout API call failed, proceeding with client-side logout:", err);
    } finally {
      // ✅ CHANGED: Run this cleanup regardless of API success/failure
      localStorage.removeItem("currentUser"); // Good practice to clear any local storage
      setUser(null);
      navigate("/");
    }
  };

  if (!user) {
    // Optional: Show a loading spinner or placeholder while fetching user
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex justify-between items-center p-4 bg-white shadow">
        <div className="flex items-center gap-2">
          <img
            src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            alt="profile"
            className="w-8 h-8 rounded-full"
          />
          <span className="font-semibold uppercase">
            {user?.name || user?.email || "Guest"}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>
      <div className="p-8">
        <Dashboard />
      </div>
    </div>
  );
}

export default Home;