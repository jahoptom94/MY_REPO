import { Firestore } from "@google-cloud/firestore";

let dbInstance: Firestore | null = null;

export function getFirestore(): Firestore {
    if (!dbInstance) {
        dbInstance = new Firestore({
            projectId: process.env.GOOGLE_CLOUD_PROJECT || undefined,
            databaseId: process.env.FIRESTORE_DATABASE_ID || "default",
        });
    }
    return dbInstance;
}
