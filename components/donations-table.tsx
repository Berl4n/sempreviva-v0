"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Pencil, Trash2, Download } from "lucide-react"
import { DonationFormDialog } from "./donation-form-dialog"
import { donationService } from "@/lib/data-service"
import { useToast } from "@/hooks/use-toast"
import type { Donation } from "@/lib/types"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface DonationsTableProps {
  donations: Donation[]
  onUpdate: () => void
  onGenerateReceipt?: (donation: Donation) => void
}

export function DonationsTable({ donations, onUpdate, onGenerateReceipt }: DonationsTableProps) {
  const [editingDonation, setEditingDonation] = useState<Donation | undefined>()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [deletingDonation, setDeletingDonation] = useState<Donation | null>(null)
  const { toast } = useToast()

  const handleDelete = () => {
    if (!deletingDonation) return

    const success = donationService.delete(deletingDonation.id)
    if (success) {
      toast({
        title: "Doação excluída",
        description: "A doação foi removida com sucesso.",
      })
      onUpdate()
    } else {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível excluir a doação.",
      })
    }
    setDeletingDonation(null)
  }

  const handleEdit = (donation: Donation) => {
    setEditingDonation(donation)
    setIsEditOpen(true)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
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

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      money: "Dinheiro",
      goods: "Bens",
      services: "Serviços",
    }
    return <Badge variant="outline">{labels[type]}</Badge>
  }

  if (donations.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Nenhuma doação encontrada.</p>
        <p className="text-sm mt-2">Registre a primeira doação para começar.</p>
      </div>
    )
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Recibo</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Doador</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {donations.map((donation) => (
              <TableRow key={donation.id}>
                <TableCell className="font-mono text-xs">{donation.receiptNumber}</TableCell>
                <TableCell>{new Date(donation.date).toLocaleDateString("pt-BR")}</TableCell>
                <TableCell className="font-medium">{donation.donorName}</TableCell>
                <TableCell>{getTypeBadge(donation.type)}</TableCell>
                <TableCell>{donation.amount ? formatCurrency(donation.amount) : "-"}</TableCell>
                <TableCell>{getStatusBadge(donation.status)}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Abrir menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onGenerateReceipt && donation.status === "confirmed" && (
                        <DropdownMenuItem onClick={() => onGenerateReceipt(donation)}>
                          <Download className="mr-2 h-4 w-4" />
                          Gerar Recibo
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleEdit(donation)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setDeletingDonation(donation)} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <DonationFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        donation={editingDonation}
        onSuccess={onUpdate}
      />

      <AlertDialog open={!!deletingDonation} onOpenChange={() => setDeletingDonation(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta doação? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
