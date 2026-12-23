export function validateAdminDemoCredentials(
  username: string,
  password: string,
  allowLocalDemo: boolean,
): boolean {
  return allowLocalDemo && username.trim().toLowerCase() === "admin" && password === "admin123";
}
