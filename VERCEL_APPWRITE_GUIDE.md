# Deploy Checklist (Only 3 Values Needed!)

All other settings already have optimal defaults built right into EduNova AI (`gemini-helium`, `https://cloud.appwrite.io/v1`, database `edunova`, collection `student_states`).

When you deploy on **Vercel**, just paste these **3 values** under **Environment Variables**:

1. `GEMINI_API_KEY` — Your Gemini API key
2. `APPWRITE_PROJECT_ID` — Your Appwrite Project ID
3. `APPWRITE_API_KEY` — Your Appwrite API Key (with **Databases** read/write scopes enabled)

Click **Deploy** — you're done!

*(Only add `APPWRITE_ENDPOINT` if your Appwrite dashboard shows a regional URL like `https://fra.cloud.appwrite.io/v1` instead of the default `https://cloud.appwrite.io/v1`.)*
