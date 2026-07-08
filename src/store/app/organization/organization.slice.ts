import { initialOrganizationState } from "./organization.initial";
import { organizationActions } from "./organization.actions";
import type { OrganizationSliceStore } from "./organization.types";

const createOrganizationSlice: OrganizationSliceStore = (set) => ({
  ...initialOrganizationState,
  ...organizationActions(set),
});

export { createOrganizationSlice };
