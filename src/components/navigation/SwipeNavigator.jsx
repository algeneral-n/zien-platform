import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../../utils";

export default function SwipeNavigator({ children, nextPage, previousPage, enabled = true }) {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(null);

  if (!enabled) return children;

  const handleDragStart = (event, info) => {
    setIsDragging(true);
    dragStartRef.current = info.point.x;
  };

  const handleDragEnd = (event, info) => {
    setIsDragging(false);
    
    const dragDistance = info.point.x - dragStartRef.current;
    const threshold = 100; // 100px threshold

    // Swipe right - previous page
    if (dragDistance > threshold && previousPage) {
      navigate(createPageUrl(previousPage));
    }
    // Swipe left - next page
    else if (dragDistance < -threshold && nextPage) {
      navigate(createPageUrl(nextPage));
    }
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={isDragging ? 'cursor-grabbing' : 'cursor-grab'}
    >
      {children}
    </motion.div>
  );
}