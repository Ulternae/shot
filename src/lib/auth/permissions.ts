import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
  memberAc,
  ownerAc,
} from "better-auth/plugins/organization/access";

const statements = {
  ...defaultStatements,
  capture: ["create", "readOwn", "readAny", "sync", "seal", "export"],
  map: ["view"],
  audit: ["view"],
  tag: ["create", "update", "delete"],
  device: ["read", "revoke"],
} as const;

const ac = createAccessControl(statements);

const owner = ac.newRole({
  ...ownerAc.statements,
  capture: ["create", "readOwn", "readAny", "sync", "seal", "export"],
  map: ["view"],
  audit: ["view"],
  tag: ["create", "update", "delete"],
  device: ["read", "revoke"],
});

const admin = ac.newRole({
  ...adminAc.statements,
  capture: ["create", "readOwn", "readAny", "sync", "seal", "export"],
  map: ["view"],
  audit: ["view"],
  tag: ["create", "update", "delete"],
  device: ["read", "revoke"],
});

const member = ac.newRole({
  ...memberAc.statements,
  capture: ["create", "readOwn", "sync"],
  map: ["view"],
  audit: [],
  tag: [],
  device: ["read"],
});

const viewer = ac.newRole({
  ...memberAc.statements,
  capture: ["readOwn"],
  map: ["view"],
  audit: [],
  tag: [],
  device: [],
});

const organizationRoles = {
  owner,
  admin,
  member,
  viewer,
};

export { ac, admin, member, organizationRoles, owner, statements, viewer };
export type OrganizationRole = keyof typeof organizationRoles;
