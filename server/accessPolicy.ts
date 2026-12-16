// Central policy for server-side authorization. Never trust a role supplied by public signup.
export const publicRegistrationRole = "ANALYST" as const;
export const supportedRoles = ["ADMIN", "CHIEF_SURVEILLANCE_OFFICER", "SENIOR_GIS_ANALYST", "ANALYST", "FIELD_OPERATIONS_OFFICER", "OPERATOR"] as const;
export function isSupportedRole(role: unknown): role is typeof supportedRoles[number] {
  return typeof role === "string" && (supportedRoles as readonly string[]).includes(role);
}
export function readBearer(header: unknown): string | undefined {
  if (typeof header !== "string") return undefined;
  const match = /^Bearer (\S+)$/i.exec(header);
  return match?.[1];
}
export function demoMutationAllowed(live: boolean): boolean {
  return !live;
}
export function validCoordinate(value: unknown, limit: number): boolean {
  if (typeof value !== "number" && (typeof value !== "string" || value.trim() === "")) return false;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= limit;
}
