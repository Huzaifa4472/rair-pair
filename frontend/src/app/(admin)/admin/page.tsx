const stats = [
  { label: "Revenue", value: "$0" },
  { label: "Orders", value: "0" },
  { label: "Products", value: "0" },
  { label: "Customers", value: "0" },
];

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Overview</h1>
      <p className="mt-1 text-sm text-charcoal/60">
        Dashboard data isn&apos;t wired up to a backend yet.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-charcoal/10 bg-white p-4"
          >
            <p className="text-sm text-charcoal/60">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
