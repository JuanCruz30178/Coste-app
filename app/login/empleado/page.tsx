import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { LoginForm } from "@/components/LoginForm";

export default function EmployeeLoginPage() {
  return (
    <AuthCard
      title="Ingresá como empleado"
      subtitle="Accedé con la cuenta que te creó tu empresa."
      footer={
        <>
          ¿Sos dueño de la empresa?{" "}
          <Link href="/login" className="font-medium text-brand hover:underline">
            Iniciá sesión acá
          </Link>
        </>
      }
    >
      <LoginForm expectedRole="employee" />
    </AuthCard>
  );
}
