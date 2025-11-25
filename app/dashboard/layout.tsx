"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Users, DollarSign, FileText, LogOut, UserCog } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import Image from "next/image"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, logout } = useAuth()
  const pathname = usePathname()

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Doadores", href: "/dashboard/donors", icon: Users },
    { name: "Doações", href: "/dashboard/donations", icon: DollarSign },
    { name: "Relatórios", href: "/dashboard/reports", icon: FileText },
    { name: "Usuários", href: "/dashboard/users", icon: UserCog },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center gap-3 font-bold text-lg">
            <Image src="/logo.png" alt="Sempreviva Logo" width={40} height={40} className="rounded-full" />
            <span>Sempreviva</span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <div className="text-sm">
              <span className="text-muted-foreground">Bem-vindo, </span>
              <span className="font-medium">{user?.name}</span>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </div>

      <div className="flex">
        <aside className="w-64 border-r min-h-[calc(100vh-4rem)] bg-muted/10">
          <nav className="p-4 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
