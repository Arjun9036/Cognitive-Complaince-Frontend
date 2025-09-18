// src/api.js

import axios from "axios";

const api = axios.create({
  // Use the environment variable for your backend URL
  baseURL: process.env.REACT_APP_API_URL,
  
  // ✅ CRITICAL: This sets the default for all requests made with this instance
  withCredentials: true, 
});

export default api;