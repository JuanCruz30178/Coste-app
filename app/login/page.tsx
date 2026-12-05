import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage(props: PageProps<"/login">) {
  const searchParams = await props.searchParams;
  const resetOk = searchParams.reset === "ok";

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
      {resetOk && (
        <p className="mb-4 rounded-lg border border-line bg-brand-soft px-4 py-3 text-sm text-brand-2">
          Contraseña actualizada. Ingresá con tu nueva contraseña.
        </p>
      )}
      <LoginForm expectedRole="owner" />
    </AuthCard>
  );
}
