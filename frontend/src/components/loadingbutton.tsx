import React, { FC } from "react";

interface LoadingButtonProps {
  loading: boolean;
  onClick?: () => void; 
  type?: "button" | "submit" | "reset"; 
  className?: string; 
  children: React.ReactNode;  
}

const LoadingButton: FC<LoadingButtonProps> = ({
  loading,
  onClick,
  type = "button", 
  className = "",  
  children,
}) => {
  const defaultClassname = "w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50";
  
  return (
    <button
      type={type}
      onClick={onClick} 
      disabled={loading}
      className={`${className ? className : defaultClassname}`}
    >
      <span className="flex items-center justify-center">
        <span>{children}</span> 

        {loading && (
          <svg
            className="animate-spin ml-2 h-4 w-4 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        )}
      </span>
    </button>
  );
};

export default LoadingButton;
