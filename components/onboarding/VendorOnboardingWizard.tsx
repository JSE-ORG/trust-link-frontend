"use client";

import {
  CheckCircle2,
  ShieldCheck,
  User,
} from "lucide-react";

import OnboardingChecklist from "@/components/onboarding/OnboardingChecklist";
import OnboardingStepComplete from "@/components/onboarding/OnboardingStepComplete";
import OnboardingStepper, {
  type OnboardingStepMeta,
} from "@/components/onboarding/OnboardingStepper";
import OnboardingStepProfile from "@/components/onboarding/OnboardingStepProfile";
import OnboardingStepReview from "@/components/onboarding/OnboardingStepReview";
import OnboardingStepWallet from "@/components/onboarding/OnboardingStepWallet";
import {
  type OnboardingStep,
  useOnboardingWizard,
} from "@/components/onboarding/useOnboardingWizard";

const steps: OnboardingStepMeta[] = [
  { title: "Connect Wallet", icon: ShieldCheck },
  { title: "Vendor Profile", icon: User },
  { title: "Review & Finish", icon: CheckCircle2 },
];

const onboardingSteps: readonly OnboardingStep[] = [0, 1, 2];

/**
 * Coordinates wallet, profile, review, and completion screens for vendor setup.
 * Progress and validation state are owned by `useOnboardingWizard`.
 *
 * @returns The onboarding stepper, active step content, and navigation checklist.
 */
export default function VendorOnboardingWizard() {
  const {
    wallet,
    state,
    errors,
    saveError,
    buttonDisabled,
    isFinishing,
    updateField,
    goToStep,
    handleBack,
    handleNext,
    handleFinish,
    goToDashboard,
  } = useOnboardingWizard();

  /** Selects the screen corresponding to the wizard's current state. */
  const stepContent = () => {
    if (state.completed) {
      return <OnboardingStepComplete onGoToDashboard={goToDashboard} />;
    }

    if (state.step === 0) {
      return (
        <OnboardingStepWallet
          isConnected={wallet.isConnected}
          publicKey={wallet.publicKey}
          isInstalled={wallet.isInstalled}
        />
      );
    }

    if (state.step === 1) {
      return (
        <OnboardingStepProfile
          shopName={state.shopName}
          description={state.description}
          website={state.website}
          shippingLocations={state.shippingLocations}
          errors={errors}
          onChange={updateField}
        />
      );
    }

    return (
      <OnboardingStepReview
        shopName={state.shopName}
        description={state.description}
        website={state.website}
        shippingLocations={state.shippingLocations}
      />
    );
  };

  /** Ignore indexes outside the wizard's declared step range. */
  const handleGoToStep = (step: number) => {
    const targetStep = onboardingSteps[step];
    if (targetStep !== undefined) goToStep(targetStep);
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        <OnboardingStepper
          steps={steps}
          currentStep={state.step}
          completed={state.completed}
          onGoToStep={handleGoToStep}
        />

        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            {stepContent()}
            {saveError && <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{saveError}</p>}
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Shop details are saved only in this browser. Completing onboarding does not publish or update your public vendor profile.</p>
          </div>

          <OnboardingChecklist
            steps={steps}
            currentStep={state.step}
            showBack={state.step > 0}
            showNext={state.step < 2}
            nextDisabled={buttonDisabled}
            isFinishing={isFinishing}
            onBack={handleBack}
            onNext={handleNext}
            onFinish={handleFinish}
          />
        </div>
      </div>
    </div>
  );
}
