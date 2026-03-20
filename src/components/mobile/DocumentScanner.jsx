import React, { useState } from 'react';
import { Scan, FileText, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import CameraCapture from './CameraCapture';
import { toast } from 'sonner';

export default function DocumentScanner({ onScanComplete, documentType = 'invoice' }) {
  const [showCamera, setShowCamera] = useState(false);
  const [scannedData, setScannedData] = useState(null);

  const schemas = {
    invoice: {
      type: 'object',
      properties: {
        invoice_number: { type: 'string' },
        client_name: { type: 'string' },
        amount: { type: 'number' },
        date: { type: 'string' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              description: { type: 'string' },
              quantity: { type: 'number' },
              price: { type: 'number' }
            }
          }
        }
      }
    },
    receipt: {
      type: 'object',
      properties: {
        merchant: { type: 'string' },
        total: { type: 'number' },
        date: { type: 'string' },
        items: { type: 'array', items: { type: 'string' } }
      }
    },
    contract: {
      type: 'object',
      properties: {
        contract_number: { type: 'string' },
        parties: { type: 'array', items: { type: 'string' } },
        start_date: { type: 'string' },
        end_date: { type: 'string' },
        value: { type: 'number' }
      }
    }
  };

  const handleCapture = async ({ file_url, data }) => {
    setScannedData({ file_url, data });
    if (onScanComplete) {
      onScanComplete({ file_url, data });
    }
    toast.success('تم المسح بنجاح!');
  };

  return (
    <>
      <Button
        onClick={() => setShowCamera(true)}
        className="bg-gradient-to-r from-blue-600 to-cyan-600 gap-2"
      >
        <Scan className="w-4 h-4" />
        مسح مستند
      </Button>

      {showCamera && (
        <CameraCapture
          onCapture={handleCapture}
          onClose={() => setShowCamera(false)}
          extractData={true}
          jsonSchema={schemas[documentType]}
        />
      )}

      {scannedData && (
        <Card className="mt-4 border-2 border-green-500">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h4 className="font-bold">تم المسح بنجاح</h4>
            </div>
            {scannedData.data && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                <pre className="text-xs overflow-auto">
                  {JSON.stringify(scannedData.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </Card>
      )}
    </>
  );
}