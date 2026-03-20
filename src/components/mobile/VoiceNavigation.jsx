import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Navigation, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import VoiceToVoiceEngine from '../voice/VoiceToVoiceEngine';
import { toast } from 'sonner';

export default function VoiceNavigation({ onNavigate }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognizedCommand, setRecognizedCommand] = useState(null);

  const navigationCommands = {
    home: ['المنزل', 'البيت', 'home'],
    work: ['العمل', 'المكتب', 'work', 'office'],
    restaurant: ['مطعم', 'restaurant', 'food', 'طعام'],
    gas: ['بنزين', 'وقود', 'gas', 'fuel', 'محطة'],
    hospital: ['مستشفى', 'hospital', 'صحة'],
    pharmacy: ['صيدلية', 'pharmacy', 'دواء']
  };

  const detectCommand = (text) => {
    const lowerText = text.toLowerCase();
    
    for (const [key, keywords] of Object.entries(navigationCommands)) {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        return key;
      }
    }
    return null;
  };

  const startListening = () => {
    setIsListening(true);
    setTranscript('');
    setRecognizedCommand(null);

    VoiceToVoiceEngine.startListening(
      (text, isFinal) => {
        setTranscript(text);
        
        if (isFinal) {
          const command = detectCommand(text);
          if (command) {
            setRecognizedCommand(command);
            VoiceToVoiceEngine.speak(`حاضر، سأوجهك إلى ${getCommandLabel(command)}`);
            
            setTimeout(() => {
              if (onNavigate) {
                onNavigate(command);
              }
              setIsListening(false);
            }, 1500);
          } else {
            VoiceToVoiceEngine.speak('عذراً، لم أفهم الوجهة. حاول مرة أخرى');
            setIsListening(false);
          }
        }
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const stopListening = () => {
    VoiceToVoiceEngine.stopListening();
    setIsListening(false);
  };

  const getCommandLabel = (command) => {
    const labels = {
      home: 'المنزل',
      work: 'العمل',
      restaurant: 'أقرب مطعم',
      gas: 'أقرب محطة وقود',
      hospital: 'أقرب مستشفى',
      pharmacy: 'أقرب صيدلية'
    };
    return labels[command] || command;
  };

  return (
    <Card className="bg-gradient-to-br from-blue-600 to-cyan-600 text-white border-0">
      <div className="p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Navigation className="w-5 h-5" />
          التنقل الصوتي
        </h3>

        <div className="text-center mb-6">
          <Button
            size="lg"
            onClick={isListening ? stopListening : startListening}
            className={`w-24 h-24 rounded-full ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                : 'bg-white text-blue-600 hover:bg-gray-100'
            }`}
          >
            {isListening ? (
              <MicOff className="w-10 h-10" />
            ) : (
              <Mic className="w-10 h-10" />
            )}
          </Button>
        </div>

        {isListening && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/10 backdrop-blur-lg rounded-lg p-4 mb-4"
          >
            <p className="text-sm text-white/70 mb-2">أستمع...</p>
            <p className="font-semibold">{transcript || 'قل وجهتك...'}</p>
          </motion.div>
        )}

        {recognizedCommand && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-500/20 border-2 border-green-400 rounded-lg p-4"
          >
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-400" />
              <span className="font-bold">{getCommandLabel(recognizedCommand)}</span>
            </div>
          </motion.div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2 text-xs">
          <div className="bg-white/10 rounded-lg p-2">جرب: "خذني للمنزل"</div>
          <div className="bg-white/10 rounded-lg p-2">جرب: "أقرب مطعم"</div>
          <div className="bg-white/10 rounded-lg p-2">جرب: "محطة وقود"</div>
          <div className="bg-white/10 rounded-lg p-2">جرب: "المستشفى"</div>
        </div>
      </div>
    </Card>
  );
}