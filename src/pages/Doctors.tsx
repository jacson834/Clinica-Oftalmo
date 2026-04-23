import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { doctors } from "@/lib/mockData";
import { Plus, Stethoscope, Clock, Mail } from "lucide-react";

export default function Doctors() {
  return (
    <>
      <PageHeader
        title="Médicos"
        description={`${doctors.length} profissionais ativos`}
        actions={<Button><Plus className="w-4 h-4 mr-2" />Novo médico</Button>}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.map((d) => (
          <Card key={d.id} className="p-6 hover:shadow-elegant transition-base border-border/60">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-primary-foreground text-lg font-semibold shadow-glow">
                {d.name.split(" ")[1]?.charAt(0) || d.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold truncate">{d.name}</h3>
                <p className="text-xs text-muted-foreground">{d.crm}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Stethoscope className="w-4 h-4 text-accent" />
                <Badge variant="secondary" className="font-normal">{d.specialty}</Badge>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-accent" />
                <span>{d.schedule}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4 text-accent" />
                <span className="truncate">{d.name.toLowerCase().replace(/\s/g, ".")}@oftalmocare.com</span>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" className="flex-1">Ver agenda</Button>
              <Button variant="ghost" size="sm" className="flex-1">Editar</Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
