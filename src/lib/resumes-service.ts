import {
  addDoc, collection, deleteDoc, doc, getCountFromServer, getDoc, onSnapshot, orderBy, query,
  serverTimestamp, Timestamp, Unsubscribe, updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { cleanForSave, computeCompletion, DEFAULT_TEMPLATE_ID, emptyContent, LIMITS, normalizeContent } from "@/lib/resume";
import type { Resume, ResumeContent, ResumeListItem } from "@/types/resume";

const resumesCol = (uid: string) => collection(db, "users", uid, "resumes");
const resumeDoc = (uid: string, id: string) => doc(db, "users", uid, "resumes", id);

const toDate = (v: unknown): Date | null => (v instanceof Timestamp ? v.toDate() : null);
const cleanTitle = (t: string) => t.trim().slice(0, 100) || "Untitled resume";

/** Live list of the user's resumes, newest first. */
export function subscribeResumes(
  uid: string,
  onData: (items: ResumeListItem[]) => void,
  onError: (err: unknown) => void,
): Unsubscribe {
  const q = query(resumesCol(uid), orderBy("updatedAt", "desc"));
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs.map((d) => {
          const data = d.data({ serverTimestamps: "estimate" });
          return {
            id: d.id,
            title: typeof data.title === "string" ? data.title : "Untitled resume",
            templateId: typeof data.templateId === "string" ? data.templateId : DEFAULT_TEMPLATE_ID,
            updatedAt: toDate(data.updatedAt),
            completion: computeCompletion(normalizeContent(data)),
          };
        }),
      ),
    onError,
  );
}

async function assertUnderLimit(uid: string) {
  const { count } = (await getCountFromServer(resumesCol(uid))).data();
  if (count >= LIMITS.maxResumes) {
    throw new Error(`You can have up to ${LIMITS.maxResumes} resumes. Delete one to create another.`);
  }
}

/** Creates a resume pre-filled with the user's profile details. Returns the new id. */
export async function createResume(uid: string, title: string): Promise<string> {
  await assertUnderLimit(uid);
  const profile = (await getDoc(doc(db, "users", uid))).data();
  const content = emptyContent({
    fullName: profile?.displayName ?? "",
    email: profile?.email ?? "",
    phone: profile?.phone ?? "",
    location: profile?.location ?? "",
  });
  const ref = await addDoc(resumesCol(uid), {
    title: cleanTitle(title),
    templateId: DEFAULT_TEMPLATE_ID,
    ...cleanForSave(content),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function duplicateResume(uid: string, id: string): Promise<string> {
  await assertUnderLimit(uid);
  const snap = await getDoc(resumeDoc(uid, id));
  if (!snap.exists()) throw new Error("That resume no longer exists.");
  const data = snap.data();
  const ref = await addDoc(resumesCol(uid), {
    ...data,
    title: cleanTitle(`${data.title ?? "Untitled resume"} (copy)`),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteResume(uid: string, id: string) {
  await deleteDoc(resumeDoc(uid, id));
}

export async function getResume(uid: string, id: string): Promise<Resume | null> {
  const snap = await getDoc(resumeDoc(uid, id));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    id: snap.id,
    title: typeof data.title === "string" ? data.title : "Untitled resume",
    templateId: typeof data.templateId === "string" ? data.templateId : DEFAULT_TEMPLATE_ID,
    content: normalizeContent(data),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function saveResume(uid: string, id: string, input: { title: string; content: ResumeContent }) {
  await updateDoc(resumeDoc(uid, id), {
    title: cleanTitle(input.title),
    ...cleanForSave(input.content),
    updatedAt: serverTimestamp(),
  });
}
