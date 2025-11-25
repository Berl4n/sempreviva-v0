"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { donorService, donationService } from "@/lib/data-service"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Donation, Donor } from "@/lib/types"

interface DonationFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  donation?: Donation
  onSuccess: () => void
}

export function DonationFormDialog({ open, onOpenChange, donation, onSuccess }: DonationFormDialogProps) {
  const [donors, setDonors] = useState<Donor[]>([])
  const [selectedDonorId, setSelectedDonorId] = useState(donation?.donorId || "")
  const [donorSearchOpen, setDonorSearchOpen] = useState(false)
  const [formData, setFormData] = useState({
    type: donation?.type || ("money" as "money" | "goods" | "services"),
    amount: donation?.amount?.toString() || "",
    description: donation?.description || "",
    paymentMethod: donation?.paymentMethod || ("pix" as any),
    status: donation?.status || ("confirmed" as "pending" | "confirmed" | "cancelled"),
    date: donation?.date || new Date().toISOString().split("T")[0],
    notes: donation?.notes || "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (open) {
      setDonors(donorService.getAll())
    }
  }, [open])

  const generateReceiptNumber = () => {
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0")
    return `REC-${year}-${random}`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const selectedDonor = donors.find((d) => d.id === selectedDonorId)
      if (!selectedDonor) {
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Selecione um doador.",
        })
        setIsLoading(false)
        return
      }

      const donationData = {
        donorId: selectedDonorId,
        donorName: selectedDonor.name,
        type: formData.type,
        amount: formData.type === "money" ? Number.parseFloat(formData.amount) : undefined,
        description: formData.description,
        paymentMethod: formData.type === "money" ? formData.paymentMethod : undefined,
        status: formData.status,
        date: formData.date,
        notes: formData.notes,
        receiptNumber: donation?.receiptNumber || generateReceiptNumber(),
        createdBy: user?.name || "Sistema",
      }

      if (donation) {
        donationService.update(donation.id, donationData)
        toast({
          title: "Doação atualizada",
          description: "As informações foram atualizadas com sucesso.",
        })
      } else {
        donationService.create(donationData)
        toast({
          title: "Doação registrada",
          description: "A doação foi registrada com sucesso.",
        })
      }

      onSuccess()
      onOpenChange(false)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Ocorreu um erro ao salvar a doação.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const selectedDonor = donors.find((d) => d.id === selectedDonorId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{donation ? "Editar Doação" : "Nova Doação"}</DialogTitle>
          <DialogDescription>
            {donation ? "Atualize as informações da doação." : "Registre uma nova doação."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Doador *</Label>
              <Popover open={donorSearchOpen} onOpenChange={setDonorSearchOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={donorSearchOpen}
                    className="w-full justify-between bg-transparent"
                  >
                    {selectedDonor ? selectedDonor.name : "Selecione um doador..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Buscar doador..." />
                    <CommandList>
                      <CommandEmpty>Nenhum doador encontrado.</CommandEmpty>
                      <CommandGroup>
                        {donors.map((donor) => (
                          <CommandItem
                            key={donor.id}
                            value={donor.name}
                            onSelect={() => {
                              setSelectedDonorId(donor.id)
                              setDonorSearchOpen(false)
                            }}
                          >
                            <Check
                              className={cn("mr-2 h-4 w-4", selectedDonorId === donor.id ? "opacity-100" : "opacity-0")}
                            />
                            <div className="flex flex-col">
                              <span>{donor.name}</span>
                              <span className="text-xs text-muted-foreground">{donor.cpfCnpj}</span>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo *</Label>
                <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="money">Dinheiro</SelectItem>
                    <SelectItem value="goods">Bens</SelectItem>
                    <SelectItem value="services">Serviços</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Data *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
            </div>

            {formData.type === "money" && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Valor (R$) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Forma de Pagamento *</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(value: any) => setFormData({ ...formData, paymentMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pix">PIX</SelectItem>
                      <SelectItem value="cash">Dinheiro</SelectItem>
                      <SelectItem value="bank_transfer">Transferência Bancária</SelectItem>
                      <SelectItem value="credit_card">Cartão de Crédito</SelectItem>
                      <SelectItem value="check">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva a doação..."
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <Select
                value={formData.status}
                onValueChange={(value: any) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmed">Confirmada</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="cancelled">Cancelada</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Observações</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Observações adicionais..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
