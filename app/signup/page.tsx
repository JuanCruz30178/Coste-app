import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { SignupForm } from "@/components/SignupForm";

export default function SignupPage() {
  return (
    <AuthCard
      title="Creá tu cuenta"
      subtitle="Subí tu primera lista de precios en un par de minutos."
      footer={
        <>
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="font-medium text-brand hover:underline">
            Ingresá
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthCard>
  );
}
