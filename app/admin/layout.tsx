import { BottomNav } from "@/components/ui/bottom-nav"
import { LayoutDashboard, UtensilsCrossed, Users, BarChart3, Settings } from "lucide-react"

const navItems = [
  { href: "/admin", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
  { href: "/admin/menu", label: "Menu", icon: <UtensilsCrossed className="w-5 h-5" /> },
  { href: "/admin/staff", label: "Staff", icon: <Users className="w-5 h-5" /> },
  { href: "/admin/analytics", label: "Analytics", icon: <BarChart3 className="w-5 h-5" /> },
  { href: "/admin/settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {children}
      <BottomNav items={navItems} />
    </div>
  )
}
