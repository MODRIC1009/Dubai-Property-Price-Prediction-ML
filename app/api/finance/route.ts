import { calculateFinance, financeSchema } from "@/lib/finance";
export async function POST(request: Request) {
  try {
    const text = await request.text();
    if (text.length > 8192)
      return Response.json({ message: "Request too large" }, { status: 413 });
    const input = financeSchema.safeParse(JSON.parse(text));
    if (!input.success)
      return Response.json(
        { message: "Invalid scenario", issues: input.error.issues },
        { status: 400 },
      );
    return Response.json(calculateFinance(input.data));
  } catch {
    return Response.json({ message: "Invalid request" }, { status: 400 });
  }
}
