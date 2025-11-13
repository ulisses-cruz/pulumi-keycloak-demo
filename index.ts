import * as keycloak from "@pulumi/keycloak";

const realm = new keycloak.Realm("realm", {
  realm: "tmp_realm",
});

const client = new keycloak.openid.Client("client", {
  realmId: realm.id,
  clientId: "tmp_client",
  accessType: "CONFIDENTIAL",
  serviceAccountsEnabled: true,
  authorization: {
    policyEnforcementMode: "ENFORCING",
    allowRemoteResourceManagement: true,
    decisionStrategy: "AFFIRMATIVE",
    keepDefaults: false,
  },
});

const role = new keycloak.Role("role", {
  realmId: realm.id,
  clientId: client.id,
  name: "user",
});

const policy = new keycloak.openid.ClientRolePolicy("policy", {
  realmId: realm.id,
  resourceServerId: client.resourceServerId,
  type: "role",
  name: "user",
  roles: [
    {
      id: role.id,
      required: false,
    },
  ],
  logic: "POSITIVE",
  decisionStrategy: "AFFIRMATIVE",
  fetchRoles: true,
});

const resource = new keycloak.openid.ClientAuthorizationResource("resource", {
  realmId: realm.id,
  resourceServerId: client.resourceServerId,
  name: "project",
  displayName: "Project",
  type: "project",
  scopes: ["create"],
  uris: ["/projects"],
});

const permission = new keycloak.openid.ClientAuthorizationPermission(
  "permission",
  {
    realmId: realm.id,
    resourceServerId: client.resourceServerId,
    name: "tmp_permission",
    resources: [resource.id],
    policies: [policy.id],
    scopes: ["create"],
    decisionStrategy: "AFFIRMATIVE",
  }
);
