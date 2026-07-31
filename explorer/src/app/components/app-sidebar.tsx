"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Bolt,
  Blocks,
  Store,
  ShoppingCart,
  LayoutDashboard,
  Package,
} from "lucide-react"

import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"

export function AppSidebar() {
  const pathname = usePathname()

  const navigation = [
    { name: "Marketplace", href: "/", icon: Store },
    { name: "My Orders", href: "/orders", icon: ShoppingCart },
    { name: "Seller Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Products", href: "/products", icon: Package },
    { separator: true },
    { name: "Lightning Invoice", href: "/invoice", icon: Bolt },
    { name: "Blockchain Explorer", href: "/explorer", icon: Blocks },
  ]

  return (
    <Sidebar className="border-r border-zinc-200">
      <SidebarHeader className="border-b border-zinc-200 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-xs font-bold text-white">
            ₿
          </div>
          <div>
            <span className="font-semibold text-zinc-900 text-sm">AfriSats</span>
            <span className="block text-[10px] text-zinc-400 leading-tight">Digital Marketplace</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>
          {navigation.map((item) => {
            if ("separator" in item) {
              return (
                <div key={`sep-${Math.random()}`} className="px-4 py-2">
                  <div className="border-t border-zinc-200" />
                </div>
              )
            }
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <SidebarMenuItem key={item.name}>
                <SidebarMenuButton asChild isActive={isActive}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      isActive
                        ? "bg-zinc-100 text-zinc-900"
                        : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.name}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}
