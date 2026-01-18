import DarkMode from "@/components/Authentication/DarkMode";
import SignInForm from "@/components/Authentication/SignInForm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Page() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken");

  if (accessToken?.value) {
    redirect("/dashboard");  
  }

  return (
    <>
      <DarkMode />
      <SignInForm />
    </>
  );
}
