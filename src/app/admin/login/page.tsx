export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Pitchside admin</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to manage orders and catalog data.</p>
        {params.error === "1" ? (
          <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            Incorrect password.
          </p>
        ) : null}
        <form action="/api/admin/login" method="post" className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            Password
            <input
              name="password"
              type="password"
              required
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#546EE5] px-4 py-2.5 font-semibold text-white"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
