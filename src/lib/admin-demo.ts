export function validateAdminDemoCredentials(
  username: string,
  password: string,
  _allowLocalDemo = true,
): boolean {
  return username.trim().toLowerCase() === "admin" && password === "admin123";
}
