import { useMemo } from "react";
import { FeatureModule } from "./feature-types";
import {
  getFeatureState,
  isFeatureEnabled,
  isMaintenanceMode,
  isFeatureVisible,
} from "./feature-service";

export const useFeature = (feature: FeatureModule) => {
  return useMemo(
    () => ({
      state: getFeatureState(feature),
      isEnabled: isFeatureEnabled(feature),
      isMaintenance: isMaintenanceMode(feature),
      isVisible: isFeatureVisible(feature),
    }),
    [feature]
  );
};
