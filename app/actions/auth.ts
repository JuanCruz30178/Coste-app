"use server";

import crypto from "node:crypto";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import {
  hashPassword,
  verifyPassword,
  setSessionCookie,
  clearSessionCookie,
  requireOwnerSession,
  getSession,
} from "@/lib/auth";
import { sendPasswordResetEmail } from "@/lib/email";

export type AuthState = { error?: string } | null;

export type PasswordResetState = { error?: string; success?: string } | null;

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

async function getBaseUrl() {
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  return `${protocol}://${host}`;
}

const signupSchema = z.object({
  name: z.string().trim().min(2, "Ingresá tu nombre."),
  email: z.string().trim().email("Ingresá un email válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export async function signupAction(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return { error: "Ya existe una cuenta con ese email." };
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email: normalizedEmail, passwordHash },
  });

  await setSessionCookie({ userId: user.id, email: normalizedEmail, name: user.name, role: "owner", businessId: user.id });
  redirect("/dashboard");
}

const ownerLoginSchema = z.object({
  email: z.string().trim().email("Ingresá un email válido."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

const employeeLoginSchema = z.object({
  username: z.string().trim().min(1, "Ingresá tu usuario."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export async function loginAction(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const expectedRole = formData.get("expectedRole");

  if (expectedRole === "employee") {
    const parsed = employeeLoginSchema.safeParse({
      username: formData.get("username"),
      password: formData.get("password"),
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
    }

    const user = await prisma.user.findUnique({ where: { username: parsed.data.username.toLowerCase() } });
    if (!user || user.role !== "employee") return { error: "Usuario o contraseña incorrectos." };

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) return { error: "Usuario o contraseña incorrectos." };

    await setSessionCookie({
      userId: user.id,
      email: user.email ?? "",
      name: user.name,
      role: "employee",
      businessId: user.ownerId!,
    });
    redirect("/empleados");
  }

  const parsed = ownerLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || user.role !== "owner") return { error: "Email o contraseña incorrectos." };

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) return { error: "Email o contraseña incorrectos." };

  await setSessionCookie({ userId: user.id, email: user.email ?? "", name: user.name, role: "owner", businessId: user.id });
  redirect("/dashboard");
}

export async function logoutAction() {
  const session = await getSession();
  await clearSessionCookie();
  redirect(session?.role === "employee" ? "/login/empleado" : "/login");
}

const employeeSchema = z.object({
  name: z.string().trim().min(2, "Ingresá el nombre del empleado."),
  username: z
    .string()
    .trim()
    .min(3, "El usuario debe tener al menos 3 caracteres.")
    .regex(/^[a-zA-Z0-9_.-]+$/, "El usuario sólo puede tener letras, números, puntos, guiones y guiones bajos."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export async function createEmployeeAction(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const owner = await requireOwnerSession();

  const parsed = employeeSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const { name, username, password } = parsed.data;
  const normalizedUsername = username.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { username: normalizedUsername } });
  if (existing) {
    return { error: "Ese usuario ya está en uso. Probá con otro." };
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.create({
    data: { name, username: normalizedUsername, passwordHash, role: "employee", ownerId: owner.userId },
  });

  revalidatePath("/dashboard/empleados");
  return null;
}

export async function deleteEmployeeAction(employeeId: string) {
  const owner = await requireOwnerSession();
  await prisma.user.deleteMany({ where: { id: employeeId, ownerId: owner.userId, role: "employee" } });
  revalidatePath("/dashboard/empleados");
}

export async function resetEmployeePasswordAction(
  _prevState: PasswordResetState,
  formData: FormData,
): Promise<PasswordResetState> {
  const owner = await requireOwnerSession();
  const employeeId = String(formData.get("employeeId") ?? "");
  const password = String(formData.get("password") ?? "");

  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };

  const employee = await prisma.user.findFirst({ where: { id: employeeId, ownerId: owner.userId, role: "employee" } });
  if (!employee) return { error: "Empleado no encontrado." };

  const passwordHash = await hashPassword(password);
  await prisma.user.update({ where: { id: employee.id }, data: { passwordHash } });

  revalidatePath("/dashboard/empleados");
  return { success: `Contraseña de ${employee.name} actualizada.` };
}

const requestResetSchema = z.object({
  email: z.string().trim().email("Ingresá un email válido."),
});

export async function requestPasswordResetAction(
  _prevState: PasswordResetState,
  formData: FormData,
): Promise<PasswordResetState> {
  const parsed = requestResetSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await prisma.user.update({ where: { id: user.id }, data: { resetToken: token, resetTokenExpiresAt } });

    const baseUrl = await getBaseUrl();
    await sendPasswordResetEmail(email, `${baseUrl}/login/restablecer/${token}`);
  }

  // Same message whether or not the email exists, so we don't reveal which emails are registered.
  return { success: "Si ese email existe, te mandamos un link para restablecer tu contraseña." };
}

const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export async function resetPasswordAction(
  _prevState: PasswordResetState,
  formData: FormData,
): Promise<PasswordResetState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const user = await prisma.user.findFirst({
    where: { resetToken: parsed.data.token, resetTokenExpiresAt: { gt: new Date() } },
  });
  if (!user) {
    return { error: "El link venció o no es válido. Pedí uno nuevo." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetToken: null, resetTokenExpiresAt: null },
  });

  redirect("/login?reset=ok");
}
