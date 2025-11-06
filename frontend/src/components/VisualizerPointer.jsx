import React, { useEffect, useState } from "react";

const VisualizerPointer = ({ 
  index, 
  containerId, 
  color, 
  label, 
  direction = "down", 
  showIndex = true,
  animationType = "pulse",
  size = "normal",
  description = null
}) => {
  const [position, setPosition] = useState({ left: 0, top: 0 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updatePosition = () => {
      const container = document.getElementById(containerId);
      if (!container) return;

      const element = document.getElementById(`${containerId}-element-${index}`);
      if (!element) return;

      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();

      const left = elementRect.left - containerRect.left + elementRect.width / 2;
      const top = direction === "up" ? elementRect.top - containerRect.top - 20 : elementRect.bottom - containerRect.top + 20;

      setPosition({ left, top });
      setIsVisible(true);
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [index, containerId, direction]);

  useEffect(() => {
    if (index !== null && index !== undefined) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [index]);

  if (index === null || index === undefined || !isVisible) return null;

  const sizeClasses = {
    small: "text-xs px-2 py-1",
    normal: "text-sm px-3 py-2",
    large: "text-base px-4 py-3"
  };

  const animationClasses = {
    pulse: "animate-pulse",
    bounce: "animate-bounce",
    ping: "animate-ping",
    none: ""
  };

  const arrowSize = size === "large" ? "border-l-6 border-r-6 border-b-6" : 
                   size === "small" ? "border-l-2 border-r-2 border-b-2" : 
                   "border-l-4 border-r-4 border-b-4";

  return (
    <div
      className={`absolute pointer-events-none z-30 transition-all duration-500 ${animationClasses[animationType]}`}
      style={{
        left: `${position.left}px`,
        top: `${position.top}px`,
        transform: "translateX(-50%)",
        opacity: isVisible ? 1 : 0,
      }}
    >
      {/* Arrow pointing to element */}
      <div 
        className={`w-0 h-0 ${arrowSize} border-transparent ${
          direction === "up" ? `border-t-${color}-400` : `border-b-${color}-400`
        }`}
        style={{
          marginBottom: direction === "up" ? "-1px" : "0px",
          marginTop: direction === "up" ? "0px" : "-1px"
        }}
      ></div>
      
      {/* Label container */}
      <div className={`bg-${color}-400 text-white ${sizeClasses[size]} rounded-lg shadow-xl border-2 border-${color}-300 whitespace-nowrap relative`}>
        <div className="font-bold">{label}</div>
        {showIndex && (
          <div className="text-xs opacity-90 mt-1">Index: {index}</div>
        )}
        {description && (
          <div className="text-xs opacity-75 mt-1 max-w-48 break-words">{description}</div>
        )}
        
        {/* Glow effect */}
        <div className={`absolute inset-0 bg-${color}-400 rounded-lg opacity-30 blur-sm -z-10`}></div>
      </div>
    </div>
  );
};

export default VisualizerPointer;
