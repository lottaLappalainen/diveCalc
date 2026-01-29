import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const Notification = () => {
  const notification = useSelector((state) => state.notification);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (notification?.message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  if (!isVisible || !notification?.message) return null;

  const getBackgroundColor = () => {
    switch (notification.stateType) {
      case "loading":
        return "#facc15";
      case "error":
        return "#f87171";
      case "success":
        return "#4ade80";
      default:
        return "#e5e7eb";
    }
  };

  const style = {
    padding: "12px 20px",
    borderRadius: "8px",
    backgroundColor: getBackgroundColor(),
    color: "#111",
    fontWeight: "500",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
    transition: "opacity 0.3s ease",
    opacity: isVisible ? 1 : 0,
  };

  return <div style={style}>{notification.message}</div>;
};

export default Notification;
