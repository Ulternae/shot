import "server-only";

import { hasOrganizationPermissions } from "./has-permission";

interface OrganizationAccess {
  canUpdateOrganization: boolean;
  canDeleteOrganization: boolean;
  canManageMembers: boolean;
  canInviteMembers: boolean;
  canCreateCaptures: boolean;
  canReadAnyCaptures: boolean;
  canExportCaptures: boolean;
  canViewMap: boolean;
  canViewAudit: boolean;
  canManageTags: boolean;
  canManageDevices: boolean;
}

const getOrganizationAccess = async (): Promise<OrganizationAccess> => {
  const [
    canUpdateOrganization,
    canDeleteOrganization,
    canManageMembers,
    canInviteMembers,
    canCreateCaptures,
    canReadAnyCaptures,
    canExportCaptures,
    canViewMap,
    canViewAudit,
    canManageTags,
    canManageDevices,
  ] = await Promise.all([
    hasOrganizationPermissions({ organization: ["update"] }),
    hasOrganizationPermissions({ organization: ["delete"] }),
    hasOrganizationPermissions({ member: ["create", "update", "delete"] }),
    hasOrganizationPermissions({ invitation: ["create"] }),
    hasOrganizationPermissions({ capture: ["create"] }),
    hasOrganizationPermissions({ capture: ["readAny"] }),
    hasOrganizationPermissions({ capture: ["export"] }),
    hasOrganizationPermissions({ map: ["view"] }),
    hasOrganizationPermissions({ audit: ["view"] }),
    hasOrganizationPermissions({ tag: ["create", "update", "delete"] }),
    hasOrganizationPermissions({ device: ["read", "revoke"] }),
  ]);

  return {
    canUpdateOrganization,
    canDeleteOrganization,
    canManageMembers,
    canInviteMembers,
    canCreateCaptures,
    canReadAnyCaptures,
    canExportCaptures,
    canViewMap,
    canViewAudit,
    canManageTags,
    canManageDevices,
  };
};

export { getOrganizationAccess };
export type { OrganizationAccess };
