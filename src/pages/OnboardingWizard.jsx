import React from "react";
import { useNavigate } from "react-router-dom";
import TenantOnboardingWizard from "../components/onboarding/TenantOnboardingWizard";
import { createPageUrl } from "../utils";

export default function OnboardingWizard() {
  const navigate = useNavigate();

  const handleComplete = (company) => {
    // Redirect to dashboard after successful setup
    setTimeout(() => {
      window.location.href = createPageUrl('Dashboard');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-sky-50 p-6">
      <TenantOnboardingWizard onComplete={handleComplete} />
    </div>
  );
}