import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { Client } from "pg";

function expectedSessionToken(password: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");
  return crypto.createHmac("sha256", secret).update(password).digest("hex");
}

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const session = cookieStore.get("pitchside_admin_session")?.value;
  if (!adminPassword || !session || session !== expectedSessionToken(adminPassword)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const formData = await request.formData();
  const reference = String(formData.get("reference") ?? "");
  const action = String(formData.get("action") ?? "");
  const status =
    action === "approve"
      ? "PAYMENT APPROVED"
      : action === "reject"
        ? "PAYMENT REJECTED"
        : "";

  if (!reference || !status || !process.env.DATABASE_URL) {
    return NextResponse.redirect(new URL("/admin?error=1", request.url));
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  try {
    await client.connect();
    await client.query("update public.orders set status = $1 where reference = $2", [status, reference]);
  } catch (error) {
    console.error(error);
  } finally {
    await client.end().catch(() => undefined);
  }

  return NextResponse.redirect(new URL("/admin", request.url));
}
