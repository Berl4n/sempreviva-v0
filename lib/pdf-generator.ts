"use client"

import jsPDF from "jspdf"
import type { Donation, Donor } from "./types"

export function generateDonationReceipt(donation: Donation, donor: Donor) {
  const doc = new jsPDF()

  // Header
  doc.setFillColor(34, 139, 34) // Green color
  doc.rect(0, 0, 210, 40, "F")

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont("helvetica", "bold")
  doc.text("SEMPREVIVA", 105, 20, { align: "center" })

  doc.setFontSize(12)
  doc.setFont("helvetica", "normal")
  doc.text("Organização Não Governamental", 105, 28, { align: "center" })
  doc.text("Transparência em Doações", 105, 35, { align: "center" })

  // Reset color for body
  doc.setTextColor(0, 0, 0)

  // Title
  doc.setFontSize(18)
  doc.setFont("helvetica", "bold")
  doc.text("RECIBO DE DOAÇÃO", 105, 55, { align: "center" })

  // Receipt number
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Recibo Nº: ${donation.receiptNumber}`, 20, 70)
  doc.text(`Data de Emissão: ${new Date().toLocaleDateString("pt-BR")}`, 150, 70)

  // Donation details
  let yPosition = 85
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.text("DADOS DA DOAÇÃO", 20, yPosition)

  yPosition += 10
  doc.setFont("helvetica", "normal")
  doc.setFontSize(11)

  doc.text("Data da Doação:", 20, yPosition)
  doc.text(new Date(donation.date).toLocaleDateString("pt-BR"), 70, yPosition)

  yPosition += 7
  doc.text("Tipo:", 20, yPosition)
  const types: Record<string, string> = {
    money: "Doação em Dinheiro",
    goods: "Doação de Bens",
    services: "Doação de Serviços",
  }
  doc.text(types[donation.type], 70, yPosition)

  if (donation.amount) {
    yPosition += 7
    doc.text("Valor:", 20, yPosition)
    const formattedAmount = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(donation.amount)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(12)
    doc.text(formattedAmount, 70, yPosition)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(11)
  }

  if (donation.paymentMethod) {
    yPosition += 7
    doc.text("Forma de Pagamento:", 20, yPosition)
    const methods: Record<string, string> = {
      cash: "Dinheiro",
      pix: "PIX",
      bank_transfer: "Transferência Bancária",
      credit_card: "Cartão de Crédito",
      check: "Cheque",
    }
    doc.text(methods[donation.paymentMethod], 70, yPosition)
  }

  yPosition += 7
  doc.text("Descrição:", 20, yPosition)

  yPosition += 7
  const descriptionLines = doc.splitTextToSize(donation.description, 170)
  doc.text(descriptionLines, 20, yPosition)
  yPosition += descriptionLines.length * 5 + 5

  // Donor details
  yPosition += 5
  doc.setFont("helvetica", "bold")
  doc.setFontSize(12)
  doc.text("DADOS DO DOADOR", 20, yPosition)

  yPosition += 10
  doc.setFont("helvetica", "normal")
  doc.setFontSize(11)

  doc.text("Nome/Razão Social:", 20, yPosition)
  doc.text(donor.name, 70, yPosition)

  yPosition += 7
  doc.text("CPF/CNPJ:", 20, yPosition)
  doc.text(donor.cpfCnpj, 70, yPosition)

  yPosition += 7
  doc.text("Email:", 20, yPosition)
  doc.text(donor.email, 70, yPosition)

  yPosition += 7
  doc.text("Telefone:", 20, yPosition)
  doc.text(donor.phone, 70, yPosition)

  yPosition += 7
  doc.text("Endereço:", 20, yPosition)
  const addressLines = doc.splitTextToSize(
    `${donor.address}, ${donor.city}/${donor.state} - CEP: ${donor.zipCode}`,
    120,
  )
  doc.text(addressLines, 70, yPosition)
  yPosition += addressLines.length * 5 + 10

  // Footer
  yPosition = Math.max(yPosition, 240)
  doc.setFontSize(10)
  doc.text("Declaramos para os devidos fins que recebemos a doação acima especificada.", 20, yPosition)

  yPosition += 15
  doc.line(70, yPosition, 140, yPosition)
  yPosition += 5
  doc.setFontSize(9)
  doc.text("Assinatura do Responsável", 105, yPosition, { align: "center" })

  yPosition += 10
  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text("Este documento foi gerado eletronicamente pelo Sistema Sempreviva Transparência", 105, yPosition, {
    align: "center",
  })

  // Save the PDF
  doc.save(`Recibo-${donation.receiptNumber}.pdf`)
}

export function generateDonationsReport(
  donations: Donation[],
  startDate: string,
  endDate: string,
  totalAmount: number,
) {
  const doc = new jsPDF()

  // Header
  doc.setFillColor(34, 139, 34)
  doc.rect(0, 0, 210, 40, "F")

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont("helvetica", "bold")
  doc.text("SEMPREVIVA", 105, 20, { align: "center" })

  doc.setFontSize(12)
  doc.setFont("helvetica", "normal")
  doc.text("Relatório de Doações", 105, 30, { align: "center" })

  doc.setTextColor(0, 0, 0)

  // Period
  doc.setFontSize(11)
  doc.text(
    `Período: ${new Date(startDate).toLocaleDateString("pt-BR")} a ${new Date(endDate).toLocaleDateString("pt-BR")}`,
    105,
    50,
    {
      align: "center",
    },
  )

  // Summary
  let yPosition = 65
  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.text("RESUMO", 20, yPosition)

  yPosition += 10
  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.text(`Total de Doações: ${donations.length}`, 20, yPosition)

  yPosition += 7
  const formattedTotal = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(totalAmount)
  doc.setFont("helvetica", "bold")
  doc.text(`Valor Total: ${formattedTotal}`, 20, yPosition)

  // Donations by type
  yPosition += 12
  doc.setFont("helvetica", "bold")
  doc.setFontSize(12)
  doc.text("POR TIPO", 20, yPosition)

  const byType: Record<string, number> = {}
  donations.forEach((d) => {
    byType[d.type] = (byType[d.type] || 0) + 1
  })

  yPosition += 8
  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  const types: Record<string, string> = {
    money: "Dinheiro",
    goods: "Bens",
    services: "Serviços",
  }
  Object.entries(byType).forEach(([type, count]) => {
    doc.text(`${types[type]}: ${count}`, 25, yPosition)
    yPosition += 6
  })

  // Table header
  yPosition += 10
  doc.setFillColor(240, 240, 240)
  doc.rect(15, yPosition - 5, 180, 8, "F")

  doc.setFont("helvetica", "bold")
  doc.setFontSize(9)
  doc.text("Data", 20, yPosition)
  doc.text("Doador", 45, yPosition)
  doc.text("Tipo", 105, yPosition)
  doc.text("Valor", 130, yPosition)
  doc.text("Status", 165, yPosition)

  // Table rows
  yPosition += 7
  doc.setFont("helvetica", "normal")

  donations.slice(0, 25).forEach((donation) => {
    if (yPosition > 270) {
      doc.addPage()
      yPosition = 20
    }

    doc.text(new Date(donation.date).toLocaleDateString("pt-BR"), 20, yPosition)
    const donorName = donation.donorName.length > 20 ? donation.donorName.substring(0, 20) + "..." : donation.donorName
    doc.text(donorName, 45, yPosition)
    doc.text(types[donation.type], 105, yPosition)

    if (donation.amount) {
      const amount = new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(donation.amount)
      doc.text(amount, 130, yPosition)
    } else {
      doc.text("-", 130, yPosition)
    }

    const statuses: Record<string, string> = {
      confirmed: "Confirmada",
      pending: "Pendente",
      cancelled: "Cancelada",
    }
    doc.text(statuses[donation.status], 165, yPosition)

    yPosition += 6
  })

  if (donations.length > 25) {
    yPosition += 5
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text(`Exibindo 25 de ${donations.length} doações. Para o relatório completo, ajuste o período.`, 20, yPosition)
  }

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text(
      `Gerado em ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR")}`,
      105,
      285,
      { align: "center" },
    )
    doc.text(`Página ${i} de ${pageCount}`, 190, 285, { align: "right" })
  }

  doc.save(`Relatorio-Doacoes-${startDate}-${endDate}.pdf`)
}
