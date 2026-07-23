import Link from "next/link"
import { QrCode, ChefHat, CreditCard, BarChart3, ArrowRight, Zap, Clock, Users } from "lucide-react"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative px-4 pt-16 pb-12 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-sm mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-brand flex items-center justify-center mx-auto mb-5 shadow-xl shadow-brand/30">
            <QrCode className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground text-balance mb-3 tracking-tight">
            TableTap
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed text-pretty mb-8">
            The all-in-one smart ordering platform for restaurants, canteens & cafes.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/auth/sign-in"
              className="bg-brand text-white font-semibold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 tap-scale shadow-lg shadow-brand/25 text-sm"
            >
              Sign In to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/auth/sign-up"
              className="bg-muted text-foreground font-semibold py-3.5 px-6 rounded-2xl tap-scale text-sm"
            >
              Register your Restaurant
            </Link>
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="px-4 pb-10 max-w-sm mx-auto">
        <h2 className="text-lg font-bold text-foreground mb-4 text-center">Everything built in</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: QrCode, title: "QR Ordering", desc: "Customers scan & order from table", color: "text-brand" },
            { icon: ChefHat, title: "Kitchen Display", desc: "Live KDS for your kitchen team", color: "text-blue-500" },
            { icon: CreditCard, title: "Razorpay Pay", desc: "UPI, cards, wallets — one tap", color: "text-green-500" },
            { icon: BarChart3, title: "Analytics", desc: "Revenue, items, peak hours", color: "text-purple-500" },
            { icon: Zap, title: "Instant KOT", desc: "Auto Kitchen Order Tickets", color: "text-yellow-500" },
            { icon: Clock, title: "Live Tracking", desc: "Real-time order status updates", color: "text-pink-500" },
          ].map((f) => (
            <div key={f.title} className="bg-card border border-border rounded-2xl p-4">
              <f.icon className={`w-5 h-5 ${f.color} mb-2`} />
              <h3 className="text-xs font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Role portals */}
      <section className="px-4 pb-20 max-w-sm mx-auto">
        <h2 className="text-lg font-bold text-foreground mb-4 text-center">Role-based portals</h2>
        <div className="space-y-2.5">
          {[
            { role: "Customer", desc: "Browse menu, order & pay from table", href: "/auth/sign-in", color: "bg-brand" },
            { role: "Kitchen Staff", desc: "Live KDS — view & update order status", href: "/kitchen", color: "bg-blue-500" },
            { role: "Cashier", desc: "Billing, cash handling & settlements", href: "/cashier", color: "bg-green-600" },
            { role: "Admin / Owner", desc: "Menu, staff, analytics & full control", href: "/admin", color: "bg-purple-600" },
          ].map((r) => (
            <Link
              key={r.role}
              href={r.href}
              className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3.5 tap-scale group"
            >
              <div className={`w-9 h-9 rounded-xl ${r.color} flex items-center justify-center shrink-0`}>
                <Users className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{r.role}</p>
                <p className="text-xs text-muted-foreground truncate">{r.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
