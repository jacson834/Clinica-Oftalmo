import { useState, useEffect } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { appointments, doctors } from "@/lib/mockData";
import { Calendar } from "@/components/ui/calendar";
import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Clock, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  agendado: "bg-muted text-muted-foreground border-border",
  confirmado: "bg-primary/10 text-primary border-primary/20",
  cancelado: "bg-destructive/10 text-destructive border-destructive/20",
  realizado: "bg-success/10 text-success border-success/20",
};

const typeColors: Record<string, string> = {
  rotina: "bg-primary",
  emergencia: "bg-destructive",
  retorno: "bg-accent",
};

export default function Schedule() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [doctorFilter, setDoctorFilter] = useState<string>("all");

  const [localAppointments, setLocalAppointments] = useState(() => {
    const saved = localStorage.getItem("oftalmocare_appointments");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return appointments;
  });

  useEffect(() => {
    localStorage.setItem("oftalmocare_appointments", JSON.stringify(localAppointments));
  }, [localAppointments]);

  const filtered = localAppointments.filter((a) => {
    if (!date) return false;
    const sameDay = isSameDay(new Date(a.date), date);
    const matchesDoctor = doctorFilter === "all" || a.doctorId === doctorFilter;
    return sameDay && matchesDoctor;
  });

  const sorted = [...filtered].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <>
      <PageHeader
        title="Agenda"
        description="Visualize e gerencie consultas"
        actions={<Button><Plus className="w-4 h-4 mr-2" />Nova consulta</Button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <Card className="p-4 border-border/60">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              locale={ptBR}
              className={cn("p-3 pointer-events-auto")}
            />
          </Card>

          <Card className="p-4 border-border/60">
            <h3 className="text-sm font-semibold mb-3">Filtrar por médico</h3>
            <div className="space-y-1">
              <button
                onClick={() => setDoctorFilter("all")}
                className={cn(
                  "w-full text-left px-3 py-2 rounded-md text-sm transition-base",
                  doctorFilter === "all" ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
                )}
              >
                Todos os médicos
              </button>
              {doctors.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDoctorFilter(d.id)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md text-sm transition-base flex items-center gap-2",
                    doctorFilter === d.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"
                  )}
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="truncate">{d.name}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <Card className="lg:col-span-2 p-6 border-border/60">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-lg">
                {date ? format(date, "EEEE, d 'de' MMMM", { locale: ptBR }) : "Selecione uma data"}
              </h3>
              <p className="text-sm text-muted-foreground">{sorted.length} consultas</p>
            </div>
          </div>

          {sorted.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground text-sm">
              Nenhuma consulta agendada para esta data.
            </div>
          ) : (
            <div className="space-y-2">
              {sorted.map((a) => (
                <div key={a.id} className="flex items-center gap-4 p-4 rounded-lg border border-border/60 hover:border-primary/40 hover:shadow-sm transition-base">
                  <div className={cn("w-1 h-12 rounded-full shrink-0", typeColors[a.type])} />
                  <div className="flex items-center gap-2 min-w-[70px]">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="font-semibold text-primary">{format(new Date(a.date), "HH:mm")}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{a.patientName}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {a.doctorName} · <span className="capitalize">{a.type}</span>
                    </p>
                  </div>
                  <Badge variant="outline" className={statusStyles[a.status]}>{a.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
