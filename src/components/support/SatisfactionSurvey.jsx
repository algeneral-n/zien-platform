import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function SatisfactionSurvey({ open, onOpenChange, ticketId }) {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [hoveredStar, setHoveredStar] = useState(0);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('يرجى تقييم الخدمة');
      return;
    }

    try {
      await base44.entities.SupportTicket.update(ticketId, {
        satisfaction_rating: rating,
        satisfaction_feedback: feedback
      });

      toast.success('شكراً لتقييمك!');
      onOpenChange(false);
    } catch (error) {
      toast.error('فشل إرسال التقييم');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">كيف كانت تجربتك؟</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="text-center">
            <p className="text-gray-600 mb-4">قيّم مستوى الخدمة التي حصلت عليها</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                >
                  <Star
                    className={`w-12 h-12 ${
                      star <= (hoveredStar || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    } transition-colors`}
                  />
                </motion.button>
              ))}
            </div>
            {rating > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-3 text-sm text-gray-600"
              >
                {rating === 5 ? '🌟 ممتاز!' : 
                 rating === 4 ? '😊 جيد جداً' : 
                 rating === 3 ? '🙂 جيد' : 
                 rating === 2 ? '😐 مقبول' : 
                 '😞 يحتاج تحسين'}
              </motion.p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">ملاحظات إضافية (اختياري)</label>
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="شاركنا رأيك لتحسين خدماتنا..."
              rows={4}
            />
          </div>

          <div className="flex gap-3">
            <Button onClick={handleSubmit} className="flex-1" disabled={rating === 0}>
              إرسال التقييم
            </Button>
            <Button onClick={() => onOpenChange(false)} variant="outline" className="flex-1">
              تخطي
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}