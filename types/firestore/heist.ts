import {
  DocumentData,
  FieldValue,
  QueryDocumentSnapshot,
} from "firebase/firestore";

export type HeistFinalStatus = "success" | "failure";

// Document — what you read from Firestore (after conversion)
export interface Heist {
  id: string;
  title: string;
  description: string;
  createdBy: string; // uid
  createdByCodename: string;
  assignedTo: string; // uid
  assignedToCodename: string;
  createdAt: Date;
  deadline: Date; // 48 hours after creation
  finalStatus: HeistFinalStatus | null; // null until resolved
}

// Create Input — what you pass to addDoc
export interface CreateHeistInput {
  title: string;
  description: string;
  createdBy: string;
  createdByCodename: string;
  assignedTo: string;
  assignedToCodename: string;
  createdAt: FieldValue; // serverTimestamp()
  deadline: Date; // see getHeistDeadline()
  finalStatus: null;
}

// Update Input — partial fields for updateDoc (no createdAt)
export interface UpdateHeistInput {
  title?: string;
  description?: string;
  createdBy?: string;
  createdByCodename?: string;
  assignedTo?: string;
  assignedToCodename?: string;
  deadline?: Date;
  finalStatus?: HeistFinalStatus | null;
}

export const HEIST_DURATION_MS = 48 * 60 * 60 * 1000;

// Deadline is 48 hours from the given creation time (defaults to now)
export const getHeistDeadline = (from: Date = new Date()): Date =>
  new Date(from.getTime() + HEIST_DURATION_MS);

export const heistConverter = {
  toFirestore: (data: Partial<Heist>): DocumentData => data,

  fromFirestore: (snapshot: QueryDocumentSnapshot): Heist => {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      deadline: data.deadline?.toDate(),
    } as Heist;
  },
};
