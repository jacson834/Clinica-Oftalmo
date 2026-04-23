import { useState, useEffect } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { invoices, monthlyRevenue } from "@/lib/mockData";
import { StatCard } from "@/components/StatCard";
import { DollarSign, TrendingUp, AlertCircle, FileDown, Plus } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  pago: "bg-success/10 text-success border-success/20",
  pendente: "bg-warning/10 text-warning border-warning/20",
  atrasado: "bg-destructive/10 text-destructive border-destructive/20",
};

const applyCurrencyMask = (value: string) => {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  const numberValue = parseInt(digits, 10) / 100;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(numberValue);
};

const parseCurrency = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits ? parseInt(digits, 10) / 100 : 0;
};

export default function Financial() {
  const [localInvoices, setLocalInvoices] = useState(() => {
    const saved = localStorage.getItem("oftalmocare_invoices");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return invoices;
  });

  useEffect(() => {
    localStorage.setItem("oftalmocare_invoices", JSON.stringify(localInvoices));
  }, [localInvoices]);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    patientName: "", service: "", paymentType: "particular",
    date: new Date().toISOString().slice(0, 10), amount: "", status: "pago"
  });

  const total = localInvoices.reduce((s, i) => s + i.amount, 0);
  const pending = localInvoices.filter((i) => i.status === "pendente").reduce((s, i) => s + i.amount, 0);
  const overdue = localInvoices.filter((i) => i.status === "atrasado").reduce((s, i) => s + i.amount, 0);

  const handleAddInvoice = () => {
    if (!form.patientName || !form.service || !form.amount) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }
    const newInvoice = {
      id: `inv${Date.now()}`,
      patientId: `p${Date.now()}`,
      patientName: form.patientName,
      service: form.service,
      amount: parseCurrency(form.amount),
      status: form.status as "pago" | "pendente" | "atrasado",
      date: form.date,
      paymentType: form.paymentType as "convenio" | "particular",
      insurer: form.paymentType === "convenio" ? "Unimed" : undefined,
    };
    setLocalInvoices([newInvoice, ...localInvoices]);
    setOpen(false);
    setForm({ patientName: "", service: "", paymentType: "particular", date: new Date().toISOString().slice(0, 10), amount: "", status: "pago" });
    toast.success("Fatura adicionada com sucesso!");
  };

  return (
    <>
      <PageHeader
        title="Financeiro"
        description="Faturas, convênios e relatórios"
        actions={
          <div className="flex gap-2">
            <Button variant="outline"><FileDown className="w-4 h-4 mr-2" />Exportar PDF</Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="w-4 h-4 mr-2" />Nova Fatura</Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader><DialogTitle>Nova Fatura</DialogTitle></DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                  <div className="col-span-2 space-y-2">
                    <Label>Paciente *</Label>
                    <Input value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value})} />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <Label>Serviço *</Label>
                    <Input value={form.service} onChange={e => setForm({...form, service: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Valor *</Label>
                    <Input 
                      value={form.amount} 
                      onChange={e => setForm({...form, amount: applyCurrencyMask(e.target.value)})} 
                      placeholder="R$ 0,00" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Data</Label>
                    <Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={v => setForm({...form, status: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pago">Pago</SelectItem>
                        <SelectItem value="pendente">Pendente</SelectItem>
                        <SelectItem value="atrasado">Atrasado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo</Label>
                    <Select value={form.paymentType} onValueChange={v => setForm({...form, paymentType: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="particular">Particular</SelectItem>
                        <SelectItem value="convenio">Convênio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                  <Button onClick={handleAddInvoice}>Salvar Fatura</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard title="Faturado (mês)" value={`R$ ${total.toLocaleString("pt-BR")}`} icon={DollarSign} variant="success" />
        <StatCard title="A receber" value={`R$ ${pending.toLocaleString("pt-BR")}`} icon={TrendingUp} variant="warning" />
        <StatCard title="Em atraso" value={`R$ ${overdue.toLocaleString("pt-BR")}`} icon={AlertCircle} variant="primary" />
      </div>

      <Card className="p-6 mb-6 border-border/60">
        <h3 className="font-semibold text-lg mb-1">Evolução do faturamento</h3>
        <p className="text-sm text-muted-foreground mb-4">Últimos 6 meses</p>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={monthlyRevenue}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
              formatter={(v: number) => [`R$ ${v.toLocaleString("pt-BR")}`, "Faturamento"]}
            />
            <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#rev)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <Card className="border-border/60 overflow-hidden">
        <div className="p-6 pb-3"><h3 className="font-semibold text-lg">Faturas recentes</h3></div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Paciente</TableHead>
              <TableHead>Serviço</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Data</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {localInvoices.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-medium">{i.patientName}</TableCell>
                <TableCell className="text-muted-foreground">{i.service}</TableCell>
                <TableCell>
                  {i.paymentType === "convenio" ? (
                    <Badge variant="secondary">{i.insurer}</Badge>
                  ) : (
                    <Badge variant="outline">Particular</Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{i.date}</TableCell>
                <TableCell className="text-right font-medium">
                  {i.amount > 0 ? `R$ ${i.amount.toLocaleString("pt-BR")}` : "—"}
                </TableCell>
                <TableCell><Badge variant="outline" className={statusColors[i.status]}>{i.status}</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
