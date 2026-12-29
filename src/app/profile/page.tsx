"use client";

import { useEffect, useRef, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { profileSchema, zodFieldErrors } from "@/lib/validation";
import { friendlyError } from "@/lib/firebase-errors";
import { AppShell } from "@/components/AppShell";
import { RouteGuard } from "@/components/RouteGuard";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { TextField } from "@/components/ui/TextField";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];


/** Center-crop to a square and shrink to a small JPEG data URL (~20-40 KB), so no Storage bucket is needed. */
async function resizeToDataUrl(file: File, size = 256): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process the image.");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function ProfilePage() {
  return (
    <RouteGuard mode="protected">
      <ProfileContent />
    </RouteGuard>
  );
}

function ProfileContent() {
  const { user, refresh } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ displayName: "", phone: "", location: "" });
  const [photoURL, setPhotoURL] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const uid = user?.uid;

  useEffect(() => {
    if (!uid || !auth.currentUser) return;
    const current = auth.currentUser;
    getDoc(doc(db, "users", uid))
      .then((snap) => {
        const d = snap.data();
        setForm({
          displayName: d?.displayName ?? current.displayName ?? "",
          phone: d?.phone ?? "",
          location: d?.location ?? "",
        });
        setPhotoURL(d?.photoURL ?? current.photoURL ?? null);
      })
      .catch((err) => setMessage({ kind: "error", text: friendlyError(err, "Could not load your profile.") }))
      .finally(() => setLoading(false));
  }, [uid]);

  async function savePhotoURL(url: string | null) {
    if (!user) return;
    await setDoc(
      doc(db, "users", user.uid),
      { email: user.email ?? "", photoURL: url, updatedAt: serverTimestamp() },
      { merge: true },
    );
    setPhotoURL(url);
  }

  async function onSelectImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !user) return;
    setMessage(null);

    if (!ALLOWED_TYPES.includes(file.type)) return setMessage({ kind: "error", text: "Please choose a JPG, PNG or WebP image." });
    if (file.size > MAX_IMAGE_BYTES) return setMessage({ kind: "error", text: "Image must be smaller than 5 MB." });

    setUploading(true);
    try {
      await savePhotoURL(await resizeToDataUrl(file));
      setMessage({ kind: "success", text: "Profile photo updated." });
    } catch (err) {
      setMessage({ kind: "error", text: friendlyError(err, "Could not upload the image.") });
    } finally {
      setUploading(false);
    }
  }

  async function onRemoveImage() {
    if (!user) return;
    setMessage(null);
    setUploading(true);
    try {
      await savePhotoURL(null);
      setMessage({ kind: "success", text: "Profile photo removed." });
    } catch (err) {
      setMessage({ kind: "error", text: friendlyError(err) });
    } finally {
      setUploading(false);
    }
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setMessage(null);
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) return setErrors(zodFieldErrors(parsed.error));
    setErrors({});

    setSaving(true);
    try {
      await setDoc(
        doc(db, "users", user.uid),
        { ...parsed.data, email: user.email ?? "", photoURL, updatedAt: serverTimestamp() },
        { merge: true },
      );
      await updateProfile(user, { displayName: parsed.data.displayName });
      await refresh();
      setMessage({ kind: "success", text: "Profile saved." });
    } catch (err) {
      setMessage({ kind: "error", text: friendlyError(err, "Could not save your profile.") });
    } finally {
      setSaving(false);
    }
  }

  const initials = (form.displayName || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <AppShell>
      <h1 className="text-2xl font-semibold">Profile settings</h1>
      <p className="mt-1 text-slate-600">Manage the details used across your resumes.</p>

      {loading ? (
        <div className="mt-10 flex justify-center">
          <Spinner />
        </div>
      ) : (
        <div className="mt-6 max-w-xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          {message && <Alert kind={message.kind}>{message.text}</Alert>}

          <div className="flex items-center gap-4">
            {photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoURL} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-semibold text-indigo-600">
                {initials}
              </div>
            )}
            <div className="space-y-2">
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => fileInput.current?.click()} loading={uploading}>
                  {photoURL ? "Change photo" : "Upload photo"}
                </Button>
                {photoURL && (
                  <Button variant="danger" onClick={onRemoveImage} disabled={uploading}>
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-xs text-slate-500">Optional. JPG, PNG or WebP, up to 5 MB.</p>
              <input ref={fileInput} type="file" accept={ALLOWED_TYPES.join(",")} className="hidden" onChange={onSelectImage} />
            </div>
          </div>

          <form onSubmit={onSave} className="space-y-4" noValidate>
            <TextField label="Full name" name="displayName" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} error={errors.displayName} />
            <TextField label="Email" name="email" value={user?.email ?? ""} disabled hint="Your email is your sign-in identity and can't be changed here." />
            <TextField label="Phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
            <TextField label="Location" name="location" placeholder="City, Country" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} error={errors.location} />
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
