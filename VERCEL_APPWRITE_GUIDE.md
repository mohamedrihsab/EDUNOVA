# EduNova AI — Live Vercel + Appwrite Checklist

Your live app URL: `https://edunova-ten-gamma.vercel.app`
Pre-configured Appwrite project: `EDUNOVA AI` (`6b28dd8200289292e784` on `https://fra.cloud.appwrite.io/v1`)

1. **In Appwrite**: Go to **Overview → Add Platform → Web App** and enter `edunova-ten-gamma.vercel.app` so the startup `client.ping()` succeeds.
2. **Push to GitHub**: Click the **GitHub** button in AI Studio so Vercel redeploys your updated code.
3. **In Vercel → Settings → Environment Variables**: Add just these **2 secret keys**:
   - `GEMINI_API_KEY` *(your Gemini key)*
   - `APPWRITE_API_KEY` *(Appwrite API key with **Databases** read/write scopes)*

*(Optional: you do not need to set `APPWRITE_PROJECT_ID`, `APPWRITE_ENDPOINT`, database ID, or collection ID — they are already configured.)*
