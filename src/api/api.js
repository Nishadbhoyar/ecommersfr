import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080",
  timeout: 10000, // Good practice: aborts the request if it takes longer than 10 seconds
  headers: {
    "Content-Type": "application/json",
  }
});

// --- REQUEST INTERCEPTOR ---
// Runs before every request is sent
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- RESPONSE INTERCEPTOR ---
// Runs every time a response is received
api.interceptors.response.use(
  (response) => {
    // If the request succeeds (2xx status code), just return the response
    return response; 
    
    // Pro-tip: You can return `response.data` here instead so you don't 
    // have to write `.then(res => res.data)` in all your components.
  },
  (error) => {
    // If the request fails (4xx or 5xx status code)
    if (error.response) {
      if (error.response.status === 401) {
        // Token is likely expired or invalid. 
        // Clear local storage and force the user back to the login page.
        console.warn("Session expired. Please log in again.");
        localStorage.removeItem("token");
        window.location.href = "/login"; 
      }
    }
    return Promise.reject(error);
  }
);

export default api;