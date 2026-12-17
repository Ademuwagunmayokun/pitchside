import { NextRequest, NextResponse } from "next/server";
import { Client } from "pg";

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 500 });
  }

  const order = await request.json();
  const required = [
    "reference",
    "customerName",
    "customerEmail",
    "customerPhone",
    "matchId",
    "matchTitle",
    "competitionName",
    "kickoffIso",
    "venueDisplay",
    "categoryId",
    "categoryName",
    "unitPriceUsd",
    "quantity",
    "totalAmountUsd",
  ];

  if (required.some((field) => order[field] === undefined || order[field] === null || order[field] === "")) {
    return NextResponse.json({ error: "Missing order fields." }, { status: 400 });
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    await client.query(
      `insert into public.orders (
        reference, created_at, customer_name, customer_email, customer_phone, match_id,
        match_title, competition_name, kickoff_at, venue_display, category_id,
        category_name, unit_price_usd, quantity, total_amount_usd, status
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'PENDING PAYMENT VERIFICATION')
      on conflict (reference) do nothing`,
      [
        order.reference,
        order.createdAtIso,
        order.customerName,
        order.customerEmail,
        order.customerPhone,
        order.matchId,
        order.matchTitle,
        order.competitionName,
        order.kickoffIso,
        order.venueDisplay,
        order.categoryId,
        order.categoryName,
        order.unitPriceUsd,
        order.quantity,
        order.totalAmountUsd,
      ],
    );
    return NextResponse.json({ reference: order.reference });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to save order." }, { status: 500 });
  } finally {
    await client.end().catch(() => undefined);
  }
}
