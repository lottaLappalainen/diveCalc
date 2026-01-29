import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const SOCKET_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL &&
    import.meta.env.VITE_API_URL.replace("/api", "")) ||
  (process.env.VITE_API_URL &&
    process.env.VITE_API_URL.replace("/api", "")) ||
  "http://localhost:3000";

export const useWebSocket = (eventId, onResultUpdate) => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!eventId) return;

    // Connect to WebSocket server
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("🔌 WebSocket connected:", socket.id);
      // Join the event room
      socket.emit("join-event", eventId);
    });

    socket.on("result-updated", (data) => {
      console.log("📡 Result updated via WebSocket:", data);
      if (data.eventId === eventId && onResultUpdate) {
        onResultUpdate(data);
      }
    });

    socket.on("result-deleted", (data) => {
      console.log("📡 Result deleted via WebSocket:", data);
      if (data.eventId === eventId && onResultUpdate) {
        onResultUpdate(data);
      }
    });

    socket.on("disconnect", () => {
      console.log("🔌 WebSocket disconnected");
    });

    socket.on("connect_error", (error) => {
      console.error("WebSocket connection error:", error);
    });

    // Cleanup
    return () => {
      if (socket) {
        socket.emit("leave-event", eventId);
        socket.disconnect();
      }
    };
  }, [eventId, onResultUpdate]);

  return socketRef.current;
};
