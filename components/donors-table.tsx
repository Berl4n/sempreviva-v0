"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { DonorFormDialog } from "./donor-form-dialog"
import { donorService } from "@/lib/data-service"
import { useToast } from "@/hooks/use-toast"
import type { Donor } from "@/lib/types"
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

interface DonorsTableProps {
  donors: Donor[]
  onUpdate: () => void
}

export function DonorsTable({ donors, onUpdate }: DonorsTableProps) {
  const [editingDonor, setEditingDonor] = useState<Donor | undefined>()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [deletingDonor, setDeletingDonor] = useState<Donor | null>(null)
  const { toast } = useToast()

  const handleDelete = () => {
    if (!deletingDonor) return

    const success = donorService.delete(deletingDonor.id)
    if (success) {
      toast({
        title: "Doador excluído",
        description: "O doador foi removido com sucesso.",
      })
      onUpdate()
    } else {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível excluir o doador.",
      })
    }
    setDeletingDonor(null)
  }

  const handleEdit = (donor: Donor) => {
    setEditingDonor(donor)
    setIsEditOpen(true)
  }

  if (donors.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Nenhum doador encontrado.</p>
        <p className="text-sm mt-2">Cadastre o primeiro doador para começar.</p>
      </div>
    )
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>CPF/CNPJ</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Cidade</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {donors.map((donor) => (
              <TableRow key={donor.id}>
                <TableCell className="font-medium">{donor.name}</TableCell>
                <TableCell>{donor.cpfCnpj}</TableCell>
                <TableCell>
                  <Badge variant={donor.category === "individual" ? "default" : "secondary"}>
                    {donor.category === "individual" ? "PF" : "PJ"}
                  </Badge>
                </TableCell>
                <TableCell>{donor.email}</TableCell>
                <TableCell>{donor.phone}</TableCell>
                <TableCell>
                  {donor.city}/{donor.state}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Abrir menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(donor)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setDeletingDonor(donor)} className="text-destructive">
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

      <DonorFormDialog open={isEditOpen} onOpenChange={setIsEditOpen} donor={editingDonor} onSuccess={onUpdate} />

      <AlertDialog open={!!deletingDonor} onOpenChange={() => setDeletingDonor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o doador {deletingDonor?.name}? Esta ação não pode ser desfeita.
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
