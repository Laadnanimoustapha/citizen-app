# E-CITIZEN
**Live Demo:** [E-CITIZEN](https://citizen-app-three.vercel.app/)
**Backend:**[BACKEND](https://dfifa-stage-backend.hf.space)

## Google OAuth

The app uses this callback path for Google sign-in:

```text
/api/auth/google/callback
```

Add the full callback URL to **Google Cloud Console > Google Auth Platform > Clients > Authorized redirect URIs**. The value must match exactly, including protocol and host:

```text
http://localhost:3000/api/auth/google/callback
https://citizen-app-three.vercel.app/api/auth/google/callback
```

For deployments, set one of these environment variables if you need to force the public URL used for Google OAuth:

```env
GOOGLE_APP_URL="https://citizen-app-three.vercel.app"
# or:
GOOGLE_REDIRECT_URI="https://citizen-app-three.vercel.app/api/auth/google/callback"
```
