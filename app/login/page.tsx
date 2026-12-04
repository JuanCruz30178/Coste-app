import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthCard
      title="Ingresá a tu cuenta"
      subtitle="Revisá el margen de tus listas de precios."
      footer={
        <>
          ¿No tenés cuenta?{" "}
          <Link href="/signup" className="font-medium text-brand hover:underline">
            Creá una gratis
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
