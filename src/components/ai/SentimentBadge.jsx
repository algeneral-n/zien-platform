import React from "react";
import { Badge } from "@/components/ui/badge";
import { Smile, Frown, Minus } from "lucide-react";

export default function SentimentBadge({ score = 0, magnitude = 0 }) {
  let label = 'محايد';
  let color = 'bg-gray-100 text-gray-700';
  let Icon = Minus;

  if (score >= 0.25) {
    label = 'إيجابي';
    color = 'bg-green-100 text-green-800';
    Icon = Smile;
  } else if (score <= -0.25) {
    label = 'سلبي';
    color = 'bg-red-100 text-red-800';
    Icon = Frown;
  }

  const perc = Math.round(((score + 1) / 2) * 100); // map [-1,1] -> [0,100]

  return (
    <div className="flex items-center gap-2">
      <Badge className={`${color} flex items-center gap-1`}> 
        <Icon className="w-3.5 h-3.5" /> {label}
      </Badge>
      <span className="text-xs text-gray-600">الدرجة: {score.toFixed(2)} • الشدة: {magnitude?.toFixed ? magnitude.toFixed(2) : magnitude}</span>
      <div className="ml-2 h-2 w-24 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full ${score >= 0 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${perc}%` }} />
      </div>
    </div>
  );
}