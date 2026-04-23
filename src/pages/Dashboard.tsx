import { useState, useMemo } from "react";
import { StatCard } from "@/components/StatCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { appointments as initialAppointments, invoices as initialInvoices, doctors as initialDoctors, patients as initialPatients } from "@/lib/mockData";
import { Users, Calendar, DollarSign, TrendingUp, Clock } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, isToday } from "date-fns";
import { ptBR } from "date-fns/locale";

const COLORS = ["hsl(205 85% 38%)", "hsl(175 70% 41%)", "hsl(190 90% 55%)", "hsl(38 95% 50%)"];

const statusColors: Record<string, string> = {
  agendado: "bg-muted text-muted-foreground",
  confirmado: "bg-primary/10 text-primary",
  cancelado: "bg-destructive/10 text-destructive",
  realizado: "bg-success/10 text-success",
};

export default function Dashboard() {
  const [localInvoices] = useState<typeof initialInvoices>(() => {
    const saved = localStorage.getItem("oftalmocare_invoices");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return initialInvoices;
  });

  const [localAppointments] = useState<typeof initialAppointments>(() => {
    const saved = localStorage.getItem("oftalmocare_appointments");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return initialAppointments;
  });

  const [localDoctors] = useState<typeof initialDoctors>(() => {
    const saved = localStorage.getItem("oftalmocare_doctors");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return initialDoctors;
  });

  const [localPatients] = useState<typeof initialPatients>(() => {
    const saved = localStorage.getItem("oftalmocare_patients");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return initialPatients;
  });

  const monthlyRevenue = useMemo(() => {
    const data = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const targetMonth = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthStr = format(targetMonth, "MMM", { locale: ptBR }).replace('.', '');
      const monthLabel = monthStr.charAt(0).toUpperCase() + monthStr.slice(1);

      const total = localInvoices
        .filter((inv) => {
          const [year, month] = inv.date.split('-');
          return parseInt(month, 10) - 1 === targetMonth.getMonth() && parseInt(year, 10) === targetMonth.getFullYear();
        })
        .reduce((acc, inv) => acc + inv.amount, 0);

      data.push({ month: monthLabel, value: total });
    }
    return data;
  }, [localInvoices]);

  const dynamicAppointmentsBySpecialty = useMemo(() => {
    const counts: Record<string, number> = {};
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    localAppointments.forEach((app) => {
      const [year, month] = app.date.split('-');
      if (parseInt(month, 10) === currentMonth && parseInt(year, 10) === currentYear) {
        const doctor = localDoctors.find((d) => d.id === app.doctorId);
        const specialty = doctor?.specialty || "Geral";
        counts[specialty] = (counts[specialty] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value); // Ordena do maior para o menor
  }, [localAppointments, localDoctors]);

  const todayAppts = localAppointments.filter((a) => isToday(new Date(a.date + "T12:00:00")));
  const revenue = monthlyRevenue[monthlyRevenue.length - 1]?.value || 0;

  const patientsThisMonth = useMemo(() => {
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    return localPatients.filter((p) => {
      if (!p.createdAt) return false;
      const [year, month] = p.createdAt.split('-');
      return parseInt(month, 10) === currentMonth && parseInt(year, 10) === currentYear;
    }).length;
  }, [localPatients]);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Visão geral da clínica · ${format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Consultas hoje" value={String(todayAppts.length)} trend="+12% vs ontem" icon={Calendar} variant="primary" />
        <StatCard title="Pacientes ativos" value={String(localPatients.length)} trend={`+${patientsThisMonth} este mês`} icon={Users} variant="accent" />
        <StatCard title="Faturamento mês" value={`R$ ${(revenue / 1000).toFixed(1)}k`} trend="+9.8% vs mês anterior" icon={DollarSign} variant="success" />
        <StatCard title="Taxa de retorno" value="78%" trend="+3% vs trimestre" icon={TrendingUp} variant="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="p-6 lg:col-span-2 border-border/60">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-lg">Faturamento mensal</h3>
              <p className="text-sm text-muted-foreground">Últimos 6 meses</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                formatter={(v: number) => [`R$ ${v.toLocaleString("pt-BR")}`, "Faturamento"]}
              />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6 border-border/60">
          <h3 className="font-semibold text-lg mb-1">Consultas por especialidade</h3>
          <p className="text-sm text-muted-foreground mb-4">Mês atual</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={dynamicAppointmentsBySpecialty} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {dynamicAppointmentsBySpecialty.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {dynamicAppointmentsBySpecialty.length === 0 && (
              <p className="text-sm text-center text-muted-foreground py-4">Nenhuma consulta no mês atual.</p>
            )}
            {dynamicAppointmentsBySpecialty.map((s, i) => (
              <div key={s.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  {s.name}
                </div>
                <span className="font-medium">{s.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6 border-border/60">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Agenda de hoje</h3>
          <Badge variant="secondary">{todayAppts.length} consultas</Badge>
        </div>
        <div className="space-y-2">
          {todayAppts.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">Nenhuma consulta para hoje.</p>}
          {todayAppts.map((a) => (
            <div key={a.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-base">
              <div className="flex items-center gap-2 min-w-[80px] text-sm font-medium text-primary">
                <Clock className="w-4 h-4" />
                {format(new Date(a.date), "HH:mm")}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{a.patientName}</p>
                <p className="text-xs text-muted-foreground truncate">{a.doctorName} · {a.type}</p>
              </div>
              <Badge className={statusColors[a.status]} variant="outline">{a.status}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
