import DarkMode from "@/components/Authentication/DarkMode"; 
import ResetPasswordForm from "@/components/Authentication/ResetPasswordForm";
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense>
      <DarkMode />

      <ResetPasswordForm />
    </Suspense>
  );
}
