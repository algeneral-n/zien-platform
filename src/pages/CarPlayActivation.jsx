import React from 'react';
import RealCarPlayActivation from '../components/carplay/RealCarPlayActivation';
import SiriShortcutsSetup from '../components/carplay/SiriShortcutsSetup';

export default function CarPlayActivation() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto p-4">
      <RealCarPlayActivation />
      <SiriShortcutsSetup />
    </div>
  );
}