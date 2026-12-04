"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  hashPassword,
  verifyPassword,
  setSessionCookie,
  clearSessionCookie,
  requireOwnerSession,
  getSession,
} from "@/lib/auth";

export type AuthState = { error?: string } | null;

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

  await setSessionCookie({ userId: user.id, email: user.email, name: user.name, role: "owner", businessId: user.id });
  redirect("/dashboard");
}

const loginSchema = z.object({
  email: z.string().trim().email("Ingresá un email válido."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export async function loginAction(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return { error: "Email o contraseña incorrectos." };

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return { error: "Email o contraseña incorrectos." };

  const role = user.role === "employee" ? "employee" : "owner";
  const businessId = role === "employee" ? user.ownerId! : user.id;

  const expectedRole = formData.get("expectedRole");
  if (expectedRole === "owner" && role === "employee") {
    return { error: "Esta cuenta es de un empleado. Iniciá sesión como Empleado." };
  }
  if (expectedRole === "employee" && role === "owner") {
    return { error: "Esta cuenta es de la empresa. Iniciá sesión como Empresa." };
  }

  await setSessionCookie({ userId: user.id, email: user.email, name: user.name, role, businessId });
  redirect(role === "employee" ? "/empleados" : "/dashboard");
}

export async function logoutAction() {
  const session = await getSession();
  await clearSessionCookie();
  redirect(session?.role === "employee" ? "/login/empleado" : "/login");
}

const employeeSchema = z.object({
  name: z.string().trim().min(2, "Ingresá el nombre del empleado."),
  email: z.string().trim().email("Ingresá un email válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export async function createEmployeeAction(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const owner = await requireOwnerSession();

  const parsed = employeeSchema.safeParse({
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
  await prisma.user.create({
    data: { name, email: normalizedEmail, passwordHash, role: "employee", ownerId: owner.userId },
  });

  revalidatePath("/dashboard/empleados");
  return null;
}

export async function deleteEmployeeAction(employeeId: string) {
  const owner = await requireOwnerSession();
  await prisma.user.deleteMany({ where: { id: employeeId, ownerId: owner.userId, role: "employee" } });
  revalidatePath("/dashboard/empleados");
}
