import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Client } from "pg";

function expectedSessionToken(password: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");
  return crypto.createHmac("sha256", secret).update(password).digest("hex");
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const session = cookieStore.get("pitchside_admin_session")?.value;

  if (!adminPassword || !session || session !== expectedSessionToken(adminPassword)) {
    redirect("/admin/login");
  }

  let orders: Array<{
    reference: string;
    created_at: string;
    customer_name: string;
    customer_email: string;
    match_title: string;
    status: string;
    total_amount_usd: string;
  }> = [];
  let databaseError = "";

  if (process.env.DATABASE_URL) {
    const client = new Client({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });
    try {
      await client.connect();
      const result = await client.query(
        "select reference, created_at, customer_name, customer_email, match_title, status, total_amount_usd from public.orders order by created_at desc limit 100",
      );
      orders = result.rows;
    } catch (error) {
      databaseError = error instanceof Error ? error.message : "Database query failed.";
    } finally {
      await client.end().catch(() => undefined);
    }
  } else {
    databaseError = "DATABASE_URL is not configured.";
  }

  const pendingOrders = orders.filter(
    (order) => order.status === "PENDING PAYMENT VERIFICATION",
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#546EE5]">Administration</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Orders</h1>
        </div>
        <div className="flex gap-2">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
            {pendingOrders.length} awaiting approval
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
            {orders.length} shown
          </span>
        </div>
      </div>

      {databaseError ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {databaseError}
        </div>
      ) : null}

      {pendingOrders.length > 0 ? (
        <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-bold text-amber-900">
            Pending verification payment — awaiting approval
          </h2>
          <p className="mt-1 text-sm text-amber-800">
            Review these submissions and approve or reject the payment.
          </p>
          <div className="mt-4 space-y-3">
            {pendingOrders.map((order) => (
              <div
                key={order.reference}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-white p-4"
              >
                <div>
                  <p className="font-mono font-bold text-slate-900">{order.reference}</p>
                  <p className="text-sm text-slate-600">
                    {order.customer_name} · {order.match_title} · ${order.total_amount_usd}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action="/api/admin/orders" method="post">
                    <input type="hidden" name="reference" value={order.reference} />
                    <input type="hidden" name="action" value="approve" />
                    <button className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">
                      Approve
                    </button>
                  </form>
                  <form action="/api/admin/orders" method="post">
                    <input type="hidden" name="reference" value={order.reference} />
                    <input type="hidden" name="action" value="reject" />
                    <button className="rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700">
                      Reject
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Match</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.reference}>
                <td className="px-4 py-3 font-semibold">{order.reference}</td>
                <td className="px-4 py-3">
                  <div>{order.customer_name}</div>
                  <div className="text-xs text-slate-500">{order.customer_email}</div>
                </td>
                <td className="px-4 py-3">{order.match_title}</td>
                <td className="px-4 py-3">${order.total_amount_usd}</td>
                <td className="px-4 py-3">{order.status}</td>
                <td className="px-4 py-3">
                  {order.status === "PENDING PAYMENT VERIFICATION" ? (
                    <form action="/api/admin/orders" method="post" className="flex gap-2">
                      <input type="hidden" name="reference" value={order.reference} />
                      <button
                        name="action"
                        value="approve"
                        className="rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white"
                      >
                        Approve
                      </button>
                      <button
                        name="action"
                        value="reject"
                        className="rounded border border-red-300 px-2 py-1 text-xs font-semibold text-red-700"
                      >
                        Reject
                      </button>
                    </form>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && !databaseError ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No orders found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
