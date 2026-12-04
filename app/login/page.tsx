import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthCard
      title="Ingresá como empresa"
      subtitle="Revisá el margen de tus listas de precios."
      footer={
        <>
          ¿No tenés cuenta?{" "}
          <Link href="/signup" className="font-medium text-brand hover:underline">
            Creá una gratis
          </Link>
        </>
      }
      secondaryFooter={
        <>
          ¿Sos empleado?{" "}
          <Link href="/login/empleado" className="font-medium text-brand hover:underline">
            Iniciá sesión acá
          </Link>
        </>
      }
    >
      <LoginForm expectedRole="owner" />
    </AuthCard>
  );
}
