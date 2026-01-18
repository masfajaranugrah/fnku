// utils/permissions.ts

// Cek apakah user mempunyai permission tertentu
export function canAccess(
  requiredPermission: string,
  userPermissions: string[] | undefined,
): boolean {
  if (!userPermissions) return false;

  return userPermissions.includes(requiredPermission);
}

// Helper untuk nge-lock menu/halaman
export function isLocked(
  requiredPermission: string,
  userPermissions: string[] | undefined,
): boolean {
  return !canAccess(requiredPermission, userPermissions);
}
