// src/api.js

import axios from "axios";

const api = axios.create({
  // Use the environment variable for your backend URL
  baseURL: "http://127.0.0.1:8000",
  
  // ✅ CRITICAL: This sets the default for all requests made with this instance
  withCredentials: true, 
});

export default api;