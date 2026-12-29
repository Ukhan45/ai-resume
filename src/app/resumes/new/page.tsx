"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { subscribeResumes } from "@/lib/resumes-service";
import { RouteGuard } from "@/components/RouteGuard";
import { Spinner } from "@/components/ui/Spinner";

/** "Resume Editor" in the sidebar: open the latest resume, or start a new one. */
export default function OpenEditorPage() {
  return (
    <RouteGuard mode="protected">
      <OpenEditor />
    </RouteGuard>
  );
}

function OpenEditor() {
  const { user } = useAuth();
  const router = useRouter();
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return;
    return subscribeResumes(
      uid,
      (items) => router.replace(items[0] ? `/resumes/${items[0].id}` : "/dashboard?new=1"),
      () => router.replace("/dashboard"),
    );
  }, [uid, router]);

  return <Spinner fullPage />;
}
