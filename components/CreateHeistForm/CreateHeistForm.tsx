"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useUser } from "@/hooks/useUser";
import {
  COLLECTIONS,
  getHeistDeadline,
  userConverter,
  type CreateHeistInput,
  type UserDoc,
} from "@/types/firestore";

type Errors = { title?: string; description?: string; assignee?: string };

const GENERIC_ERROR = "Something went wrong. Please try again.";

export default function CreateHeistForm() {
  const router = useRouter();
  const { user } = useUser();
  const uid = user?.uid;

  const [users, setUsers] = useState<UserDoc[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        const snapshot = await getDocs(
          collection(db, COLLECTIONS.USERS).withConverter(userConverter),
        );
        if (cancelled) return;
        const others = snapshot.docs
          .map((d) => d.data())
          .filter((u) => u.id !== uid)
          .sort((a, b) => a.codename.localeCompare(b.codename));
        setUsers(others);
      } catch (error) {
        console.error("Failed to load users", error);
        if (!cancelled) setUsersError(true);
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    }

    loadUsers();
    return () => {
      cancelled = true;
    };
  }, [uid]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const assignee = users.find((u) => u.id === assigneeId);

    const next: Errors = {};
    if (!trimmedTitle) next.title = "Title is required";
    if (!trimmedDescription) next.description = "Description is required";
    if (!assignee) next.assignee = "Please choose an assignee";

    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0 || !assignee) return;

    if (!user || !user.displayName) {
      setFormError(GENERIC_ERROR);
      return;
    }

    setSubmitting(true);

    try {
      const heist: CreateHeistInput = {
        title: trimmedTitle,
        description: trimmedDescription,
        createdBy: user.uid,
        createdByCodename: user.displayName,
        assignedTo: assignee.id,
        assignedToCodename: assignee.codename,
        createdAt: serverTimestamp(),
        deadline: getHeistDeadline(),
        finalStatus: null,
      };
      await addDoc(collection(db, COLLECTIONS.HEISTS), heist);
      router.push("/heists");
    } catch (error) {
      console.error("Failed to create heist", error);
      setFormError(GENERIC_ERROR);
      setSubmitting(false);
    }
  }

  if (loadingUsers) {
    return <p className="form-status">Loading…</p>;
  }

  if (usersError) {
    return (
      <p role="alert" className="form-error">
        {GENERIC_ERROR}
      </p>
    );
  }

  if (users.length === 0) {
    return (
      <p className="form-status">
        There are no other users to assign a heist to yet.
      </p>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="heist-title" className="form-label">
          Title
        </label>
        <input
          id="heist-title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={errors.title ? true : undefined}
          aria-describedby={errors.title ? "heist-title-error" : undefined}
          className="form-input"
        />
        {errors.title && (
          <p id="heist-title-error" role="alert" className="form-error">
            {errors.title}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="heist-description" className="form-label">
          Description
        </label>
        <textarea
          id="heist-description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={
            errors.description ? "heist-description-error" : undefined
          }
          className="form-input form-textarea"
        />
        {errors.description && (
          <p id="heist-description-error" role="alert" className="form-error">
            {errors.description}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="heist-assignee" className="form-label">
          Assign to
        </label>
        <select
          id="heist-assignee"
          name="assignee"
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          aria-invalid={errors.assignee ? true : undefined}
          aria-describedby={
            errors.assignee ? "heist-assignee-error" : undefined
          }
          className="form-input"
        >
          <option value="">Select a user</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.codename}
            </option>
          ))}
        </select>
        {errors.assignee && (
          <p id="heist-assignee-error" role="alert" className="form-error">
            {errors.assignee}
          </p>
        )}
      </div>

      {formError && (
        <p role="alert" className="form-error">
          {formError}
        </p>
      )}

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Creating…" : "Create Heist"}
      </button>
    </form>
  );
}
