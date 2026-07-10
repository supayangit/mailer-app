import {
  signup as signupAPI,
  login as loginAPI,
  signInWithGoogle as signInWithGoogleAPI,
  fetchUserProfile,
  sendVerificationEmail as sendVerificationEmailAPI,
  verifyEmail as verifyEmailAPI,
} from '@/lib/authClient'

export function useAuth() {
  return {
    signup: signupAPI,
    login: loginAPI,
    signInWithGoogle: signInWithGoogleAPI,
    fetchProfile: fetchUserProfile,
    sendVerificationEmail: sendVerificationEmailAPI,
    verifyEmail: verifyEmailAPI,
  }
}

export default useAuth
