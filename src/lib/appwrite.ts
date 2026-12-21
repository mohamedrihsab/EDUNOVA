import { Account, Client } from 'appwrite';

export const APPWRITE_ENDPOINT =
  (import.meta.env.VITE_APPWRITE_ENDPOINT as string | undefined) ||
  'https://fra.cloud.appwrite.io/v1';

export const APPWRITE_PROJECT_ID =
  (import.meta.env.VITE_APPWRITE_PROJECT_ID as string | undefined) ||
  '6b28dd8200289292e784';

export const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

export const account = new Account(client);

let pingSent = false;

/** Sends a single connectivity ping to Appwrite on app startup. */
export async function pingAppwriteOnce(): Promise<boolean> {
  if (pingSent) return false;
  pingSent = true;
  try {
    await client.ping();
    return true;
  } catch {
    return false;
  }
}
