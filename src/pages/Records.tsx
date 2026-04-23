import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { patients, medicalRecords } from "@/lib/mockData";
import { ArrowLeft, FileText, Eye, Plus, Calendar, Download, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { downloadPrescriptionPdf } from "@/lib/prescriptionPdf";

interface MedicalRecord {
  id: string; patientId: string; date: string; doctorName: string; notes: string; prescription: string;
  acuityOD: string; acuityOE: string; refractionOD: { sph: string; cyl: string; axis: string; };
  refractionOE: { sph: string; cyl: string; axis: string; }; tonometryOD: string; tonometryOE: string;
  fundoscopy: string; visualField: string;
}

const calculateAge = (birthDate: string) => {
  if (!birthDate) return "";
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return `${age} anos`;
};

const extraMedicalRecords: MedicalRecord[] = [
  {
    id: "rec_ext1_1", patientId: "ext1", date: "2023-06-15", doctorName: "Dra. Helena Martins",
    notes: "Consulta de rotina. Paciente relata leve dificuldade para ler de longe. Refração realizada.",
    prescription: "Lentes para correção de astigmatismo.",
    acuityOD: "20/25", acuityOE: "20/25",
    refractionOD: { sph: "0.00", cyl: "-0.75", axis: "180" },
    refractionOE: { sph: "0.00", cyl: "-0.50", axis: "175" },
    tonometryOD: "15", tonometryOE: "15",
    fundoscopy: "Normal, sem alterações.", visualField: "Normal."
  },
  {
    id: "rec_ext2_1", patientId: "ext2", date: "2023-07-20", doctorName: "Dr. João Silva",
    notes: "Primeira consulta. Histórico familiar de glaucoma. Realizado exame de tonometria e fundoscopia para acompanhamento.",
    prescription: "Nenhuma prescrição no momento. Retorno em 1 ano para acompanhamento.",
    acuityOD: "20/20", acuityOE: "20/20",
    refractionOD: { sph: "+0.25", cyl: "", axis: "" },
    refractionOE: { sph: "+0.25", cyl: "", axis: "" },
    tonometryOD: "18", tonometryOE: "19",
    fundoscopy: "Escavação de nervo óptico suspeita. Acompanhar.", visualField: "Solicitado exame de campo visual."
  },
  {
    id: "rec_ext3_1", patientId: "ext3", date: "2023-08-05", doctorName: "Dra. Helena Martins",
    notes: "Paciente com queixa de visão embaçada para longe. Diagnóstico de miopia.",
    prescription: "Óculos para miopia. Longe: OD -2.00, OE -2.50.",
    acuityOD: "20/100", acuityOE: "20/120",
    refractionOD: { sph: "-2.00", cyl: "", axis: "" },
    refractionOE: { sph: "-2.50", cyl: "", axis: "" },
    tonometryOD: "14", tonometryOE: "14",
    fundoscopy: "Sem alterações.", visualField: "Normal."
  },
  {
    id: "rec_ext3_2", patientId: "ext3", date: "2024-01-15", doctorName: "Dra. Helena Martins",
    notes: "Consulta de acompanhamento. Paciente adaptada aos óculos. Refração estável.",
    prescription: "Manter prescrição atual.",
    acuityOD: "20/20 (com correção)", acuityOE: "20/20 (com correção)",
    refractionOD: { sph: "-2.00", cyl: "", axis: "" },
    refractionOE: { sph: "-2.50", cyl: "", axis: "" },
    tonometryOD: "15", tonometryOE: "14",
    fundoscopy: "Sem alterações.", visualField: "Normal."
  },
  {
    id: "rec_ext4_1", patientId: "ext4", date: "2023-09-12", doctorName: "Dr. João Silva",
    notes: "Paciente com presbiopia (vista cansada). Necessita de óculos para leitura.",
    prescription: "Óculos para perto: Adição +2.00.",
    acuityOD: "20/20", acuityOE: "20/20",
    refractionOD: { sph: "+2.00", cyl: "", axis: "" },
    refractionOE: { sph: "+2.00", cyl: "", axis: "" },
    tonometryOD: "16", tonometryOE: "16",
    fundoscopy: "Normal.", visualField: "Normal."
  }
];

export default function Records() {
  const { id } = useParams();

  const [localPatients] = useState(() => {
    const saved = localStorage.getItem("oftalmocare_patients");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return patients;
  });

  const [localRecords, setLocalRecords] = useState(() => {
    const saved = localStorage.getItem("oftalmocare_medicalRecords");
    let loaded = medicalRecords;
    if (saved) {
      try { loaded = JSON.parse(saved); } catch (e) {}
    }
    const merged = [...loaded];
    extraMedicalRecords.forEach(er => {
      if (!merged.find(r => r.id === er.id)) merged.push(er);
    });
    return merged;
  });

  useEffect(() => {
    localStorage.setItem("oftalmocare_medicalRecords", JSON.stringify(localRecords));
  }, [localRecords]);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    doctorName: "Dra. Helena Martins",
    notes: "",
    prescription: "",
    acuityOD: "20/20", acuityOE: "20/20",
    sphOD: "", cylOD: "", axisOD: "",
    sphOE: "", cylOE: "", axisOE: "",
    tonometryOD: "14", tonometryOE: "14",
    fundoscopy: "Retina aplicada, mácula sem alterações.",
    visualField: "Sem alterações."
  });

  const handleAddRecord = () => {
    if (!form.notes) {
      toast.error("Preencha as anotações do atendimento.");
      return;
    }
    const newRecord = {
      id: `r${Date.now()}`, patientId: id as string, date: form.date, doctorName: form.doctorName, notes: form.notes, prescription: form.prescription,
      acuityOD: form.acuityOD, acuityOE: form.acuityOE,
      refractionOD: { sph: form.sphOD, cyl: form.cylOD, axis: form.axisOD },
      refractionOE: { sph: form.sphOE, cyl: form.cylOE, axis: form.axisOE },
      tonometryOD: form.tonometryOD, tonometryOE: form.tonometryOE, fundoscopy: form.fundoscopy, visualField: form.visualField,
    };
    setLocalRecords([newRecord, ...localRecords]);
    setOpen(false);
    setForm({ ...form, notes: "", prescription: "", sphOD: "", cylOD: "", axisOD: "", sphOE: "", cylOE: "", axisOE: "" });
    toast.success("Atendimento salvo com sucesso!");
  };

  if (!id) {
    return (
      <>
        <PageHeader title="Prontuários" description="Selecione um paciente para visualizar o prontuário" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {localPatients.map((p) => {
            const records = localRecords.filter((r) => r.patientId === p.id);
            return (
              <Card key={p.id} className="p-5 hover:shadow-elegant transition-base border-border/60">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full gradient-accent flex items-center justify-center text-accent-foreground font-semibold">
                    {p.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium truncate">{p.name}</h3>
                    <p className="text-xs text-muted-foreground">{records.length} atendimentos</p>
                  </div>
                </div>
                <Button asChild size="sm" variant="outline" className="w-full">
                  <Link to={`/prontuarios/${p.id}`}><FileText className="w-4 h-4 mr-2" />Abrir prontuário</Link>
                </Button>
              </Card>
            );
          })}
        </div>
      </>
    );
  }

  const patient = localPatients.find((p) => p.id === id);
  const records = localRecords
    .filter((r) => r.patientId === id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (!patient) return <p>Paciente não encontrado.</p>;

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-4">
        <Link to="/prontuarios"><ArrowLeft className="w-4 h-4 mr-2" />Voltar</Link>
      </Button>

      <PageHeader
        title={patient.name}
        description={`CPF ${patient.cpf}${patient.birthDate ? ` · Nasc. ${patient.birthDate.split('-').reverse().join('/')} (${calculateAge(patient.birthDate)})` : ''}`}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />Novo atendimento</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Novo Atendimento</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Médico</Label>
                  <Input value={form.doctorName} onChange={e => setForm({...form, doctorName: e.target.value})} />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Anotações Clínicas *</Label>
                  <Textarea rows={3} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Prescrição (Receita)</Label>
                  <Textarea rows={2} value={form.prescription} onChange={e => setForm({...form, prescription: e.target.value})} />
                </div>
                <div className="col-span-2 border-t pt-4 mt-2">
                  <h4 className="font-semibold text-sm mb-3 text-muted-foreground">Exame Oftalmológico</h4>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase text-primary">Olho Direito (OD)</p>
                      <div className="grid grid-cols-3 gap-2">
                        <div><Label className="text-[10px] uppercase">Esférico</Label><Input className="h-8 text-xs" value={form.sphOD} onChange={e=>setForm({...form, sphOD: e.target.value})}/></div>
                        <div><Label className="text-[10px] uppercase">Cilíndrico</Label><Input className="h-8 text-xs" value={form.cylOD} onChange={e=>setForm({...form, cylOD: e.target.value})}/></div>
                        <div><Label className="text-[10px] uppercase">Eixo</Label><Input className="h-8 text-xs" value={form.axisOD} onChange={e=>setForm({...form, axisOD: e.target.value})}/></div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><Label className="text-[10px] uppercase">Acuidade</Label><Input className="h-8 text-xs" value={form.acuityOD} onChange={e=>setForm({...form, acuityOD: e.target.value})}/></div>
                        <div><Label className="text-[10px] uppercase">Tonometria</Label><Input className="h-8 text-xs" value={form.tonometryOD} onChange={e=>setForm({...form, tonometryOD: e.target.value})}/></div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-xs font-semibold uppercase text-primary">Olho Esquerdo (OE)</p>
                      <div className="grid grid-cols-3 gap-2">
                        <div><Label className="text-[10px] uppercase">Esférico</Label><Input className="h-8 text-xs" value={form.sphOE} onChange={e=>setForm({...form, sphOE: e.target.value})}/></div>
                        <div><Label className="text-[10px] uppercase">Cilíndrico</Label><Input className="h-8 text-xs" value={form.cylOE} onChange={e=>setForm({...form, cylOE: e.target.value})}/></div>
                        <div><Label className="text-[10px] uppercase">Eixo</Label><Input className="h-8 text-xs" value={form.axisOE} onChange={e=>setForm({...form, axisOE: e.target.value})}/></div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><Label className="text-[10px] uppercase">Acuidade</Label><Input className="h-8 text-xs" value={form.acuityOE} onChange={e=>setForm({...form, acuityOE: e.target.value})}/></div>
                        <div><Label className="text-[10px] uppercase">Tonometria</Label><Input className="h-8 text-xs" value={form.tonometryOE} onChange={e=>setForm({...form, tonometryOE: e.target.value})}/></div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="space-y-2"><Label className="text-[10px] uppercase">Fundoscopia</Label><Input value={form.fundoscopy} onChange={e=>setForm({...form, fundoscopy: e.target.value})}/></div>
                    <div className="space-y-2"><Label className="text-[10px] uppercase">Campo Visual</Label><Input value={form.visualField} onChange={e=>setForm({...form, visualField: e.target.value})}/></div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button onClick={handleAddRecord}>Salvar atendimento</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="p-5 border-border/60">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Contato</h3>
          <div className="space-y-1.5 text-sm">
            <p>{patient.phone}</p>
            <p>{patient.whatsapp}</p>
            <p>{patient.email}</p>
            <p className="text-muted-foreground">{patient.address}</p>
          </div>
        </Card>
        <Card className="p-5 border-border/60 lg:col-span-2">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Histórico médico</h3>
          <p className="text-sm">{patient.history || "Sem registros."}</p>
        </Card>
      </div>

      <Tabs defaultValue="atendimentos">
        <TabsList>
          <TabsTrigger value="atendimentos">Atendimentos</TabsTrigger>
          <TabsTrigger value="oftalmo">Exames Oftalmológicos</TabsTrigger>
          <TabsTrigger value="prescricoes">Prescrições</TabsTrigger>
        </TabsList>

        <TabsContent value="atendimentos" className="mt-4 space-y-3">
          {records.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">Nenhum atendimento registrado.</p>}
          {records.map((r) => (
            <Card key={r.id} className="p-5 border-border/60">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="font-medium">{format(new Date(r.date), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}</span>
                </div>
                <Badge variant="secondary">{r.doctorName}</Badge>
              </div>
              <p className="text-sm mb-3">{r.notes}</p>
              <div className="text-xs text-muted-foreground border-t border-border/60 pt-3">
                <strong>Prescrição:</strong> {r.prescription}
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="oftalmo" className="mt-4 space-y-3">
          {records.map((r) => (
            <Card key={r.id} className="p-5 border-border/60">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold flex items-center gap-2"><Eye className="w-4 h-4 text-primary" />Exame em {format(new Date(r.date), "dd/MM/yyyy")}</h4>
                <Badge variant="secondary">{r.doctorName}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Olho Direito (OD)</p>
                  <p>Acuidade: <strong>{r.acuityOD}</strong></p>
                  <p>Refração: {r.refractionOD.sph} / {r.refractionOD.cyl} × {r.refractionOD.axis}°</p>
                  <p>Tonometria: <strong>{r.tonometryOD}</strong></p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Olho Esquerdo (OE)</p>
                  <p>Acuidade: <strong>{r.acuityOE}</strong></p>
                  <p>Refração: {r.refractionOE.sph} / {r.refractionOE.cyl} × {r.refractionOE.axis}°</p>
                  <p>Tonometria: <strong>{r.tonometryOE}</strong></p>
                </div>
                <div className="col-span-2 pt-3 border-t border-border/60 space-y-1.5">
                  <p><span className="text-muted-foreground">Fundoscopia:</span> {r.fundoscopy}</p>
                  <p><span className="text-muted-foreground">Campo visual:</span> {r.visualField}</p>
                </div>
                <div className="col-span-2 flex justify-end gap-2 mt-2 pt-4 border-t border-border/60">
                  <Button variant="outline" size="sm" onClick={() => {
                    if (!patient.whatsapp && !patient.phone) {
                      toast.error("Paciente sem telefone/WhatsApp cadastrado.");
                      return;
                    }
                    const phone = (patient.whatsapp || patient.phone || "").replace(/\D/g, "");
                    const msg = `Olá, ${patient.name.split(" ")[0]}! Aqui é da clínica. Segue em anexo a sua receita oftalmológica do atendimento de hoje com ${r.doctorName}. Qualquer dúvida, estamos à disposição!`;
                    window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(msg)}`, '_blank');
                  }}>
                    <MessageCircle className="w-4 h-4 mr-2 text-success" />WhatsApp
                  </Button>
                  <Button size="sm" onClick={() => {
                    downloadPrescriptionPdf({
                      patient, doctorName: r.doctorName,
                      od: { sph: r.refractionOD.sph, cyl: r.refractionOD.cyl, axis: r.refractionOD.axis, acuity: r.acuityOD, tonometry: r.tonometryOD },
                      oe: { sph: r.refractionOE.sph, cyl: r.refractionOE.cyl, axis: r.refractionOE.axis, acuity: r.acuityOE, tonometry: r.tonometryOE },
                      fundoscopy: r.fundoscopy, visualField: r.visualField,
                    });
                    toast.success("PDF baixado! Agora é só anexar no WhatsApp.");
                  }}>
                    <Download className="w-4 h-4 mr-2" />Baixar Receita PDF
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="prescricoes" className="mt-4 space-y-3">
          {records.map((r) => (
            <Card key={r.id} className="p-5 border-border/60">
              <p className="text-sm font-medium mb-1">{format(new Date(r.date), "dd/MM/yyyy")} · {r.doctorName}</p>
              <p className="text-sm text-muted-foreground">{r.prescription}</p>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </>
  );
}
