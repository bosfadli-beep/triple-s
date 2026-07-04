import { featureRegistry } from "./feature-registry";
import { FeatureModule, FeatureState } from "./feature-types";

export const getFeatureState = (feature: FeatureModule): FeatureState => {
  return featureRegistry[feature]?.state || "disabled";
};

export const isFeatureEnabled = (feature: FeatureModule): boolean => {
  return getFeatureState(feature) === "enabled";
};

export const isMaintenanceMode = (feature: FeatureModule): boolean => {
  return getFeatureState(feature) === "maintenance";
};

export const isFeatureVisible = (feature: FeatureModule): boolean => {
  const state = getFeatureState(feature);
  return state === "enabled" || state === "maintenance";
};
