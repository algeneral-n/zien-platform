import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, CheckCircle } from "lucide-react";

export default function OTPVerification({ email, loginType }) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Verify OTP
      const storedOTP = sessionStorage.getItem('otp_code');
      const storedEmail = sessionStorage.getItem('otp_email');
      const expiry = sessionStorage.getItem('otp_expiry');

      if (!storedOTP || !storedEmail || !expiry) {
        alert("انتهت صلاحية رمز التحقق. يرجى إعادة المحاولة.");
        return;
      }

      if (Date.now() > parseInt(expiry)) {
        alert("انتهت صلاحية رمز التحقق. يرجى إعادة المحاولة.");
        sessionStorage.removeItem('otp_code');
        sessionStorage.removeItem('otp_email');
        sessionStorage.removeItem('otp_expiry');
        return;
      }

      if (otp !== storedOTP || email !== storedEmail) {
        alert("رمز التحقق غير صحيح");
        return;
      }

      // Clear OTP
      sessionStorage.removeItem('otp_code');
      sessionStorage.removeItem('otp_email');
      sessionStorage.removeItem('otp_expiry');

      // Redirect
      window.location.href = "/Dashboard";
    } catch (error) {
      alert("فشل التحقق: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleVerify} className="space-y-4 mt-4">
      <div className="bg-gradient-to-r from-[#00B4D8]/10 to-[#0077B6]/10 p-4 rounded-xl border border-[#00B4D8]/30">
        <p className="text-sm text-gray-700 text-center">
          تم إرسال رمز التحقق إلى <span className="font-bold">{email}</span>
        </p>
      </div>

      <div>
        <Label className="text-gray-700">رمز التحقق (OTP)</Label>
        <Input
          type="text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="000000"
          maxLength={6}
          required
          className="mt-1 border-[#00B4D8]/30 text-center text-2xl tracking-widest"
          dir="ltr"
        />
      </div>

      <Button
        type="submit"
        disabled={loading || otp.length !== 6}
        className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6] hover:from-[#0077B6] hover:to-[#03045E] text-white shadow-lg py-6"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 ml-2 animate-spin" />
            جاري التحقق...
          </>
        ) : (
          <>
            <CheckCircle className="w-5 h-5 ml-2" />
            تحقق من الرمز
          </>
        )}
      </Button>
    </form>
  );
}