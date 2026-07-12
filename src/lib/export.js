import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

function formatMoney(v) {
  if (v === null || v === undefined || v === "") return "-";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
}

function formatDate(ts) {
  if (!ts) return "-";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleDateString("pt-BR");
}

export function exportClientsToPDF(clients) {
  const docPdf = new jsPDF();
  docPdf.setFontSize(16);
  docPdf.text("DevClientes — Lista de Clientes", 14, 18);
  docPdf.setFontSize(10);
  docPdf.setTextColor(120);
  docPdf.text(`Gerado em ${new Date().toLocaleDateString("pt-BR")}`, 14, 24);

  autoTable(docPdf, {
    startY: 30,
    head: [["Nome", "Empresa", "Contato", "Telefone", "Orçamento", "Cadastro"]],
    body: clients.map((c) => [
      c.name || "-",
      c.company || "-",
      c.contact || "-",
      c.phone || "-",
      formatMoney(c.budgetFinal),
      formatDate(c.createdAt),
    ]),
    headStyles: { fillColor: [15, 36, 64] },
    styles: { fontSize: 9 },
  });

  docPdf.save("devclientes-clientes.pdf");
}

export function exportClientsToExcel(clients) {
  const rows = clients.map((c) => ({
    Nome: c.name || "",
    Empresa: c.company || "",
    "Contato (e-mail/instagram)": c.contact || "",
    "Telefone/WhatsApp": c.phone || "",
    Endereço: c.address || "",
    Observações: c.notes || "",
    "Orçamento Final": c.budgetFinal || "",
    "Data de cadastro": formatDate(c.createdAt),
  }));
  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 24 }, { wch: 20 }, { wch: 26 }, { wch: 18 },
    { wch: 30 }, { wch: 30 }, { wch: 16 }, { wch: 14 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Clientes");
  XLSX.writeFile(workbook, "devclientes-clientes.xlsx");
}
