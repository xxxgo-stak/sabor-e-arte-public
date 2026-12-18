import { z } from "zod";

export function validationErrorResponse(error: z.ZodError) {
  const isDev = process.env.NODE_ENV === "development";

  return Response.json(
    {
      error: "Dados invalidos",
      ...(isDev ? { details: error.flatten().fieldErrors } : {}),
    },
    { status: 400 }
  );
}

export function errorResponse(message: string, status = 500) {
  return Response.json({ error: message }, { status });
}
