// src/components/ui/DangerButton.jsx
export default function DangerButton({ children, onClick, type = "button", className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`
        bg-red-600
        hover:bg-red-700
        text-white
        font-medium
        text-sm
        px-4
        py-2
        rounded-full
        shadow-sm
        hover:shadow-md
        transition
        cursor-pointer
        ${className}
      `}
    >
      {children}
    </button>
  );
}
