// src/components/ui/Button.jsx
export default function Button({ children, onClick, type = "button", className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`
        bg-[#0195FF] 
        hover:bg-[#1A3C7F]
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
 