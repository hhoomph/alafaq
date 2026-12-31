import { createAuthClient } from 'better-auth/client'

// Better Auth defaults to the current origin's /api/auth, just like the dashboard.
export const authClient = createAuthClient()

// Export the client for API calls
export default authClient

// Export type for session data
export interface Session {
  user: {
    id: string
    email: string
    name?: string
    image?: string | null
    emailVerified: boolean
  }
  session: {
    id: string
    userId: string
    expiresAt: Date
  }
}
