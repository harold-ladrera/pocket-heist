import { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";

// Document — a user's public profile in the `users` collection
export interface UserDoc {
  id: string; // uid
  codename: string;
}

export const userConverter = {
  toFirestore: (data: UserDoc): DocumentData => data,

  fromFirestore: (snapshot: QueryDocumentSnapshot): UserDoc => {
    const data = snapshot.data();
    return { id: snapshot.id, codename: data.codename };
  },
};
