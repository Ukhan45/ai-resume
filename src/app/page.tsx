import { redirect } from "next/navigation";

// The dashboard route guard sends signed-out users to /login.
export default function Home() {
  redirect("/dashboard");
}
