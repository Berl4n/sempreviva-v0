"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DonationFormDialog } from "@/components/donation-form-dialog"
import { DonationsTable } from "@/components/donations-table"
import { donationService, donorService } from "@/lib/data-service"
import { generateDonationReceipt } from "@/lib/pdf-generator"
import { sendDonationReceiptEmail } from "@/lib/email-service"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search } from "lucide-react"
import type { Donation } from "@/lib/types"

export default function DonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([])
  const [filteredDonations, setFilteredDonations] = useState<Donation[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()

  const loadDonations = () => {
    const allDonations = donationService
      .getAll()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    setDonations(allDonations)
    setFilteredDonations(allDonations)
  }

  useEffect(() => {
    loadDonations()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredDonations(donations)
    } else {
      const lowerQuery = searchQuery.toLowerCase()
      const results = donations.filter(
        (d) =>
          d.donorName.toLowerCase().includes(lowerQuery) ||
          d.receiptNumber.toLowerCase().includes(lowerQuery) ||
          d.description.toLowerCase().includes(lowerQuery),
      )
      setFilteredDonations(results)
    }
  }, [searchQuery, donations])

  const handleGenerateReceipt = async (donation: Donation) => {
    const donor = donorService.getById(donation.donorId)
    if (!donor) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Doador não encontrado.",
      })
      return
    }

    try {
      // Generate PDF
      generateDonationReceipt(donation, donor)

      // Send email
      const emailSent = await sendDonationReceiptEmail(donation, donor)

      toast({
        title: "Recibo gerado",
        description: emailSent
          ? "O recibo foi gerado e enviado por email com sucesso."
          : "O recibo foi gerado, mas houve um erro ao enviar o email.",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Ocorreu um erro ao gerar o recibo.",
      })
    }
  }

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Doações</h1>
          <p className="text-muted-foreground mt-2">Registre e gerencie todas as doações recebidas</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div>
                <CardTitle>Lista de Doações</CardTitle>
                <CardDescription>{donations.length} doação(ões) registrada(s)</CardDescription>
              </div>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Nova Doação
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por doador, recibo ou descrição..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <DonationsTable
              donations={filteredDonations}
              onUpdate={loadDonations}
              onGenerateReceipt={handleGenerateReceipt}
            />
          </CardContent>
        </Card>

        <DonationFormDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onSuccess={loadDonations} />
      </div>
    </ProtectedRoute>
  )
}
