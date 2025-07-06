import axios from "axios";
// import { notifyServerStatus } from "@/components/dialog/ServerStatusBanner";

// Creamos una instancia personalizada de axios
const processService = axios.create({
  baseURL: import.meta.env.VITE_PROCESS_SERVICE_URL + "/api/v1",
  headers: {
    "Content-Type": "application/json",
  }
});


export default processService;