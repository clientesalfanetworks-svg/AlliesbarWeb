import { useState } from "react";

export type Step = "station" | "inventory" | "cocktails" | "details" | "review";

export const usePointSaleSteps = (mode: "create" | "edit" = "create") => {
  const [currentStep, setCurrentStep] = useState<Step>(mode === "edit" ? "details" : "station");

  const goTo = (step: Step) => {
    setCurrentStep(step);
  };

  const goNext = () => {
    const steps: Step[] = mode === "edit" 
      ? ["details", "inventory", "cocktails"]
      : ["station", "inventory", "cocktails", "details", "review"];
    
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const goBack = () => {
    const steps: Step[] = mode === "edit"
      ? ["details", "inventory", "cocktails"]
      : ["station", "inventory", "cocktails", "details", "review"];
    
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const reset = () => {
    setCurrentStep(mode === "edit" ? "details" : "station");
  };

  const stepNumber = (() => {
    const steps: Step[] = mode === "edit"
      ? ["details", "inventory", "cocktails"]
      : ["station", "inventory", "cocktails", "details", "review"];
    return steps.indexOf(currentStep) + 1;
  })();

  return {
    currentStep,
    stepNumber,
    goTo,
    goNext,
    goBack,
    reset,
  };
};