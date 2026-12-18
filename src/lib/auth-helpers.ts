import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user) {
    return { error: "Nao autorizado", status: 401 as const, session: null };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin" && role !== "superadmin") {
    return { error: "Acesso negado", status: 403 as const, session: null };
  }

  return { error: null, status: 200 as const, session };
}

export function unauthorizedResponse(message = "Nao autorizado", status = 401) {
  return Response.json({ error: message }, { status });
}
