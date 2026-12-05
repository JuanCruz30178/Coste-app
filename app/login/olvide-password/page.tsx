import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { RequestResetForm } from "@/components/RequestResetForm";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Recuperar contraseña"
      subtitle="Te mandamos un link a tu email para elegir una nueva."
      footer={
        <>
          ¿Te acordaste?{" "}
          <Link href="/login" className="font-medium text-brand hover:underline">
            Volvé a iniciar sesión
          </Link>
        </>
      }
    >
      <RequestResetForm />
    </AuthCard>
  );
}
