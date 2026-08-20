// Stub backend auth service for institution users
// This service is optional and may not be implemented in all environments

export async function backendLogin(
  _email: string,
  _password: string,
  _role: 'student' | 'teacher' | null
): Promise<{ success: boolean; data: any }> {
  // Stub implementation - always return failure to fall back to Firebase
  return {
    success: false,
    data: null,
  }
}
