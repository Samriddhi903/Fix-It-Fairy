import { useCallback } from "react";

const useModeHistorySwitch = ({
  mode,
  setMode,
  isLoaded,
  parseInput,
  generators,
  setCurrentStep,
  onError,
}) => {
  return useCallback(
    (newMode) => {
      if (mode === newMode) return;

      if (isLoaded) {
        try {
          const input = parseInput();
          generators[newMode](input);
          setMode(newMode);
        } catch (error) {
          onError(error);
        }
      } else {
        setMode(newMode);
      }
    },
    [mode, setMode, isLoaded, parseInput, generators, setCurrentStep, onError]
  );
};

export { useModeHistorySwitch };
