import { db } from "./firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export interface Notification {
    id?: string;
    userId: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    createdAt: any;
}

export const sendNotification = async (userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    try {
        await addDoc(collection(db, "users", userId, "notifications"), {
            title,
            message,
            type,
            read: false,
            createdAt: serverTimestamp()
        });

        // In a real app with a backend, here we would also trigger:
        // 1. SendGrid Email
        // 2. Twilio SMS
        console.log(`[MOCK External Service] Sending Email to user ${userId}: ${title} - ${message}`);
        console.log(`[MOCK External Service] Sending SMS to user ${userId}: ${title} - ${message}`);

    } catch (error) {
        console.error("Error sending notification:", error);
    }
};
