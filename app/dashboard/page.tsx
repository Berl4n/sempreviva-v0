"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DashboardStatsCards } from "@/components/dashboard-stats"
import { DonationsChart } from "@/components/donations-chart"
import { donationService } from "@/lib/data-service"
import { Plus, Users, DollarSign, FileText } from "lucide-react"
import type { DashboardStats } from "@/lib/types"

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const router = useRouter()

  useEffect(() => {
    const dashboardStats = donationService.getDashboardStats()
    setStats(dashboardStats)
  }, [])

  if (!stats) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-2">Visão geral do sistema de doações</p>
          </div>
          <Button onClick={() => router.push("/dashboard/donations")}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Doação
          </Button>
        </div>

        <DashboardStatsCards stats={stats} />

        <div className="grid gap-6 md:grid-cols-7">
          <div className="md:col-span-4">
            <DonationsChart stats={stats} />
          </div>
          <div className="md:col-span-3 space-y-4">
            <Card
              className="cursor-pointer hover:bg-accent transition-colors"
              onClick={() => router.push("/dashboard/donors")}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Doadores</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalDonors}</div>
                <p className="text-xs text-muted-foreground mt-1">Gerenciar cadastro de doadores</p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:bg-accent transition-colors"
              onClick={() => router.push("/dashboard/donations")}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Doações</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalDonations}</div>
                <p className="text-xs text-muted-foreground mt-1">Registrar e consultar doações</p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:bg-accent transition-colors"
              onClick={() => router.push("/dashboard/reports")}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Relatórios</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">PDF</div>
                <p className="text-xs text-muted-foreground mt-1">Gerar relatórios detalhados</p>
              </CardContent>
            </Card>

            <Card className="bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-lg">Doações por Tipo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Dinheiro</span>
                  <span className="font-bold">{stats.donationsByType.money || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Bens</span>
                  <span className="font-bold">{stats.donationsByType.goods || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Serviços</span>
                  <span className="font-bold">{stats.donationsByType.services || 0}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}
