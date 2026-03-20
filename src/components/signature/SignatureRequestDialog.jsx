import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X, Send, FileSignature } from "lucide-react";
import { toast } from "sonner";

export default function SignatureRequestDialog({ open, onOpenChange, contract }) {
  const [signers, setSigners] = useState([{ name: "", email: "" }]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const addSigner = () => {
    setSigners([...signers, { name: "", email: "" }]);
  };

  const removeSigner = (index) => {
    setSigners(signers.filter((_, i) => i !== index));
  };

  const updateSigner = (index, field, value) => {
    const updated = [...signers];
    updated[index][field] = value;
    setSigners(updated);
  };

  const sendSignatureRequest = async () => {
    if (signers.some(s => !s.name || !s.email)) {
      toast.error("يرجى إدخال اسم وبريد إلكتروني لجميع الموقعين");
      return;
    }

    setLoading(true);
    try {
      // Create signature request in database
      const signatureRequest = await base44.entities.SignatureRequest.create({
        contract_id: contract.id,
        document_name: contract.title,
        document_url: contract.contract_file_url,
        signers: signers.map(s => ({ ...s, status: 'pending' })),
        message,
        status: 'draft'
      });

      // Send to DocuSign
      const response = await base44.functions.invoke('docuSignSignature', {
        action: 'create_envelope',
        document_url: contract.contract_file_url,
        document_name: contract.title,
        signers,
        message
      });

      if (response.data.success) {
        // Update with envelope ID
        await base44.entities.SignatureRequest.update(signatureRequest.id, {
          envelope_id: response.data.envelope_id,
          status: 'sent',
          sent_date: new Date().toISOString()
        });

        // Send email notifications
        for (const signer of signers) {
          await base44.integrations.Core.SendEmail({
            to: signer.email,
            subject: `طلب توقيع: ${contract.title}`,
            body: `مرحباً ${signer.name},\n\nيرجى التوقيع على المستند: ${contract.title}\n\n${message}\n\nشكراً`
          });
        }

        toast.success("تم إرسال طلب التوقيع بنجاح!");
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Signature request error:', error);
      toast.error("فشل إرسال طلب التوقيع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-blue-600" />
            طلب توقيع إلكتروني
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <Label>المستند</Label>
            <div className="mt-2 p-3 bg-gray-50 rounded-lg">
              <p className="font-semibold">{contract?.title}</p>
              <p className="text-sm text-gray-600">{contract?.contract_number}</p>
            </div>
          </div>

          <div>
            <Label>الموقعون</Label>
            <div className="space-y-2 mt-2">
              {signers.map((signer, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="الاسم"
                    value={signer.name}
                    onChange={(e) => updateSigner(index, 'name', e.target.value)}
                  />
                  <Input
                    type="email"
                    placeholder="البريد الإلكتروني"
                    value={signer.email}
                    onChange={(e) => updateSigner(index, 'email', e.target.value)}
                  />
                  {signers.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSigner(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={addSigner}
                className="w-full"
              >
                <Plus className="w-4 h-4 ml-2" />
                إضافة موقع
              </Button>
            </div>
          </div>

          <div>
            <Label>رسالة (اختياري)</Label>
            <Textarea
              placeholder="أضف رسالة للموقعين..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-2"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            إلغاء
          </Button>
          <Button
            onClick={sendSignatureRequest}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Send className="w-4 h-4 ml-2" />
            {loading ? "جاري الإرسال..." : "إرسال طلب التوقيع"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}