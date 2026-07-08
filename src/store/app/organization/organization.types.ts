import type { Store } from "@/store/types";
import type { AppStoreState } from "../app.store";

type ActiveOrganization = {
  id: string;
  name: string;
  slug: string;
};

type SetActiveOrganization = {
  organization: ActiveOrganization;
};

export type OrganizationState = {
  activeOrganization: ActiveOrganization | null;
};

export type OrganizationActions = {
  clearActiveOrganization: () => void;
  setActiveOrganization: (p: SetActiveOrganization) => void;
};

export type OrganizationSlice = OrganizationState & OrganizationActions;
export type OrganizationSliceStore = Store<AppStoreState, OrganizationSlice>;
export type { ActiveOrganization, SetActiveOrganization };
