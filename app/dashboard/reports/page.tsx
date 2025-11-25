"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { donationService } from "@/lib/data-service"
import { generateDonationsReport } from "@/lib/pdf-generator"
import { useToast } from "@/hooks/use-toast"
import { FileText, Download, PieChart } from "lucide-react"
import type { Donation } from "@/lib/types"

export default function ReportsPage() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [donations, setDonations] = useState<Donation[]>([])
  const [filteredDonations, setFilteredDonations] = useState<Donation[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    // Set default dates (last 30 days)
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 30)

    setStartDate(start.toISOString().split("T")[0])
    setEndDate(end.toISOString().split("T")[0])

    setDonations(donationService.getAll())
  }, [])

  useEffect(() => {
    if (startDate && endDate) {
      const filtered = donationService.getByDateRange(startDate, endDate).filter((d) => d.status === "confirmed")
      setFilteredDonations(filtered)
    }
  }, [startDate, endDate, donations])

  const handleGenerateReport = () => {
    if (!startDate || !endDate) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Selecione o período do relatório.",
      })
      return
    }

    setIsGenerating(true)

    try {
      const totalAmount = filteredDonations.reduce((sum, d) => sum + (d.amount || 0), 0)
      generateDonationsReport(filteredDonations, startDate, endDate, totalAmount)

      toast({
        title: "Relatório gerado",
        description: "O relatório foi gerado com sucesso.",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Ocorreu um erro ao gerar o relatório.",
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const totalAmount = filteredDonations.reduce((sum, d) => sum + (d.amount || 0), 0)

  const byType: Record<string, { count: number; amount: number }> = {}
  filteredDonations.forEach((d) => {
    if (!byType[d.type]) {
      byType[d.type] = { count: 0, amount: 0 }
    }
    byType[d.type].count++
    byType[d.type].amount += d.amount || 0
  })

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const typeLabels: Record<string, string> = {
    money: "Dinheiro",
    goods: "Bens",
    services: "Serviços",
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground mt-2">Gere relatórios detalhados das doações recebidas</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Gerar Relatório de Doações
            </CardTitle>
            <CardDescription>Selecione o período para gerar o relatório em PDF</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startDate">Data Inicial</Label>
                <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">Data Final</Label>
                <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total de Doações</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{filteredDonations.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Valor Total</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalAmount)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Valor Médio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {filteredDonations.length > 0
                      ? formatCurrency(totalAmount / filteredDonations.length)
                      : formatCurrency(0)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <PieChart className="h-4 w-4" />
                  Doações por Tipo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(byType).map(([type, data]) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="font-medium">{typeLabels[type]}</div>
                        <div className="text-sm text-muted-foreground">({data.count} doações)</div>
                      </div>
                      <div className="font-semibold">{formatCurrency(data.amount)}</div>
                    </div>
                  ))}
                  {Object.keys(byType).length === 0 && (
                    <div className="text-center text-muted-foreground py-4">Nenhuma doação no período selecionado</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleGenerateReport}
              disabled={isGenerating || filteredDonations.length === 0}
              className="w-full"
              size="lg"
            >
              <Download className="mr-2 h-4 w-4" />
              {isGenerating ? "Gerando..." : "Gerar Relatório PDF"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  )
}
