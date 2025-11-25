"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { donationService } from "@/lib/data-service"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Heart, LogOut, Mail, Phone, MapPin, Calendar, DollarSign, Package, Wrench, Download } from "lucide-react"
import type { Donation } from "@/lib/types"
import { generateDonationReceipt } from "@/lib/pdf-generator"
import { DonorDonationDialog } from "@/components/donor-donation-dialog"
import Image from "next/image"

export default function DonorPortalPage() {
  const { donor, logout } = useAuth()
  const router = useRouter()
  const [donations, setDonations] = useState<Donation[]>([])
  const [stats, setStats] = useState({
    total: 0,
    totalAmount: 0,
    confirmed: 0,
    pending: 0,
  })

  const loadDonations = () => {
    if (!donor) return

    const donorDonations = donationService.getByDonor(donor.id)
    setDonations(donorDonations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))

    const confirmed = donorDonations.filter((d) => d.status === "confirmed")
    setStats({
      total: donorDonations.length,
      totalAmount: confirmed.reduce((sum, d) => sum + (d.amount || 0), 0),
      confirmed: confirmed.length,
      pending: donorDonations.filter((d) => d.status === "pending").length,
    })
  }

  useEffect(() => {
    if (!donor) {
      router.push("/donor-login")
      return
    }

    loadDonations()
  }, [donor, router])

  if (!donor) {
    return null
  }

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      money: "Dinheiro",
      goods: "Bens",
      services: "Serviços",
    }
    return types[type] || type
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "money":
        return <DollarSign className="h-4 w-4" />
      case "goods":
        return <Package className="h-4 w-4" />
      case "services":
        return <Wrench className="h-4 w-4" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      confirmed: "default",
      pending: "secondary",
      cancelled: "destructive",
    }
    const labels: Record<string, string> = {
      confirmed: "Confirmada",
      pending: "Pendente",
      cancelled: "Cancelada",
    }
    return <Badge variant={variants[status]}>{labels[status]}</Badge>
  }

  const handleDownloadReceipt = (donation: Donation) => {
    generateDonationReceipt(donation, donor)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Sempreviva Logo" width={48} height={48} className="rounded-full" />
            <div>
              <h1 className="text-xl font-bold text-balance">Portal do Doador</h1>
              <p className="text-sm text-muted-foreground">Sempreviva Transparência</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <DonorDonationDialog donor={donor} onSuccess={loadDonations} />
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle>Meu Perfil</CardTitle>
            <CardDescription>Informações do doador</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Nome</p>
                  <p className="text-base">{donor.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">CPF/CNPJ</p>
                  <p className="text-base">{donor.cpfCnpj}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm">{donor.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm">{donor.phone}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="text-sm">
                    <p>{donor.address}</p>
                    <p>
                      {donor.city}, {donor.state} - {donor.zipCode}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Categoria</p>
                  <Badge variant="outline">
                    {donor.category === "individual" ? "Pessoa Física" : "Pessoa Jurídica"}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total de Doações</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Valor Total</CardDescription>
              <CardTitle className="text-3xl">
                {stats.totalAmount.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Confirmadas</CardDescription>
              <CardTitle className="text-3xl text-primary">{stats.confirmed}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pendentes</CardDescription>
              <CardTitle className="text-3xl text-amber-600">{stats.pending}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Donations Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Minhas Doações</CardTitle>
                <CardDescription>Histórico completo de suas contribuições</CardDescription>
              </div>
              <DonorDonationDialog donor={donor} onSuccess={loadDonations} />
            </div>
          </CardHeader>
          <CardContent>
            {donations.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-lg font-medium">Nenhuma doação registrada</p>
                <p className="text-sm text-muted-foreground">
                  Clique no botão acima para registrar sua primeira doação
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Recibo</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {donations.map((donation) => (
                      <TableRow key={donation.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {new Date(donation.date).toLocaleDateString("pt-BR")}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{donation.receiptNumber}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTypeIcon(donation.type)}
                            {getTypeLabel(donation.type)}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{donation.description}</TableCell>
                        <TableCell>
                          {donation.amount
                            ? donation.amount.toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                              })
                            : "-"}
                        </TableCell>
                        <TableCell>{getStatusBadge(donation.status)}</TableCell>
                        <TableCell className="text-right">
                          {donation.status === "confirmed" && (
                            <Button variant="ghost" size="sm" onClick={() => handleDownloadReceipt(donation)}>
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
