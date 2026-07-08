import type { OrganizationActions, OrganizationSliceStore } from "./organization.types";

const organizationActions = (
  set: Parameters<OrganizationSliceStore>[0],
): OrganizationActions => ({
  clearActiveOrganization: () =>
    set(
      (state) => {
        state.activeOrganization = null;
      },
      false,
      "organization/clearActiveOrganization",
    ),
  setActiveOrganization: ({ organization }) =>
    set(
      (state) => {
        state.activeOrganization = organization;
      },
      false,
      "organization/setActiveOrganization",
    ),
});

export { organizationActions };
