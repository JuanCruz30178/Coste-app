import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export default async function ResetPasswordPage(props: PageProps<"/login/restablecer/[token]">) {
  const { token } = await props.params;

  return (
    <AuthCard
      title="Elegí tu nueva contraseña"
      subtitle="Este link vence a la hora de haberlo pedido."
      footer={
        <>
          ¿El link no funciona?{" "}
          <Link href="/login/olvide-password" className="font-medium text-brand hover:underline">
            Pedí uno nuevo
          </Link>
        </>
      }
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
