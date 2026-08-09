import axios from "axios";

const apiClient = axios.create({

  baseURL: "http://localhost:8000/api", //"http://localhost:8000/api",
  //baseURL: "https://apis.logosperu.com/api-desarrollo/masivos/public/api", //"http://localhost:8000/api",

  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

//Interceptor opcional para token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
