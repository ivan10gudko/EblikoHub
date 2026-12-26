import axios from "axios";

const MEDIA_API_URL = import.meta.env.VITE_MEDIA_API_URL || "http://localhost:5016";

export const mediaClient = axios.create({
  baseURL: MEDIA_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});
