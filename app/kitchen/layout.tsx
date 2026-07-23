import { BottomNav } from "@/components/ui/bottom-nav"
import { ClipboardList, Bell, Settings, LayoutGrid } from "lucide-react"

const navItems = [
  { href: "/kitchen", label: "Live Orders", icon: <LayoutGrid className="w-5 h-5" /> },
  { href: "/kitchen/queue", label: "Queue", icon: <ClipboardList className="w-5 h-5" /> },
  { href: "/kitchen/alerts", label: "Alerts", icon: <Bell className="w-5 h-5" /> },
  { href: "/kitchen/settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
]

export default function KitchenLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {children}
      <BottomNav items={navItems} />
    </div>
  )
}
