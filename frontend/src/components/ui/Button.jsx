// src/components/ui/Button.jsx
export default function Button({ children, onClick, type = "button", className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`
        bg-white 
        hover:bg-[#BFDBFE]
        font-medium 
        text-black
        text-sm
        px-4 
        py-2 
        rounded-full 
        shadow-sm 
        hover:shadow-md 
        transition 
        cursor-pointer
        border border-gray-300
        ${className}
      `}
    >
      {children}
    </button>
  );
}
 