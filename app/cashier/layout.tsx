import { BottomNav } from "@/components/ui/bottom-nav"
import { Receipt, CreditCard, ClipboardList, Settings } from "lucide-react"

const navItems = [
  { href: "/cashier", label: "Billing", icon: <Receipt className="w-5 h-5" /> },
  { href: "/cashier/orders", label: "Orders", icon: <ClipboardList className="w-5 h-5" /> },
  { href: "/cashier/payments", label: "Payments", icon: <CreditCard className="w-5 h-5" /> },
  { href: "/cashier/settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
]

export default function CashierLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {children}
      <BottomNav items={navItems} />
    </div>
  )
}
