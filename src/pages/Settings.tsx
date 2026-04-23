import { useState, useRef } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  ClinicSettings,
  DEFAULT_SETTINGS,
  loadClinicSettings,
  saveClinicSettings,
} from "@/lib/clinicSettings";
import { downloadPrescriptionPdf } from "@/lib/prescriptionPdf";
import { patients, appointments, medicalRecords, invoices } from "@/lib/mockData";
import { toast } from "sonner";
import { Building2, Stethoscope, FileText, RotateCcw, Save, Eye, Download, Upload } from "lucide-react";

export default function Settings() {
  const [form, setForm] = useState<ClinicSettings>(() => loadClinicSettings());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = <K extends keyof ClinicSettings>(key: K, value: ClinicSettings[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!form.name.trim()) { toast.error("Nome da clínica é obrigatório"); return; }
    saveClinicSettings(form);
    toast.success("Configurações salvas. Os PDFs já refletem as mudanças.");
  };

  const handleReset = () => {
    setForm(DEFAULT_SETTINGS);
    saveClinicSettings(DEFAULT_SETTINGS);
    toast.success("Configurações restauradas para o padrão");
  };

  const handlePreview = () => {
    saveClinicSettings(form);
    downloadPrescriptionPdf({
      patient: patients[0],
      od: { sph: "-1.00", cyl: "-0.25", axis: "180", acuity: "20/20", tonometry: "14" },
      oe: { sph: "-0.75", cyl: "-0.50", axis: "175", acuity: "20/25", tonometry: "13" },
      fundoscopy: "Retina aplicada, mácula sem alterações.",
      visualField: "Sem alterações.",
    });
    toast.success("Pré-visualização baixada");
  };

  const handleExportBackup = () => {
    const backupData = {
      settings: form,
      patients,
      appointments,
      medicalRecords,
      invoices,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup_oftalmocare_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Backup exportado com sucesso!");
  };

  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);

        if (parsed.settings && parsed.patients) {
          setForm(parsed.settings);
          saveClinicSettings(parsed.settings);

          // Substitui os dados mockados atuais na memória
          if (parsed.patients) { patients.length = 0; patients.push(...parsed.patients); }
          if (parsed.appointments) { appointments.length = 0; appointments.push(...parsed.appointments); }
          if (parsed.medicalRecords) { medicalRecords.length = 0; medicalRecords.push(...parsed.medicalRecords); }
          if (parsed.invoices) { invoices.length = 0; invoices.push(...parsed.invoices); }

          toast.success("Backup restaurado com sucesso!");
        } else {
          toast.error("Arquivo de backup inválido ou incompatível.");
        }
      } catch (error) {
        toast.error("Erro ao ler o arquivo de backup.");
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Personalize os dados da clínica usados em PDFs, receitas e relatórios"
        actions={
          <div className="flex gap-2">
            <input type="file" accept=".json" className="hidden" ref={fileInputRef} onChange={handleImportBackup} />
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4 mr-2" />Importar Backup
            </Button>
            <Button variant="outline" onClick={handleExportBackup}>
              <Download className="w-4 h-4 mr-2" />Exportar Backup
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />Restaurar padrão
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />Salvar
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Clínica */}
          <Card className="p-6 border-border/60">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Dados da clínica</h3>
                <p className="text-xs text-muted-foreground">Aparecem no cabeçalho dos documentos</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label>Nome da clínica *</Label>
                <Input value={form.name} onChange={(e) => update("name", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>CNPJ</Label>
                <Input value={form.cnpj} onChange={(e) => update("cnpj", e.target.value)} placeholder="00.000.000/0001-00" />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Endereço</Label>
                <Input value={form.address} onChange={(e) => update("address", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input value={form.website} onChange={(e) => update("website", e.target.value)} />
              </div>
            </div>
          </Card>

          {/* Médico padrão */}
          <Card className="p-6 border-border/60">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold">Médico responsável (assinatura padrão)</h3>
                <p className="text-xs text-muted-foreground">Usado quando nenhum médico específico for selecionado</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input value={form.doctorName} onChange={(e) => update("doctorName", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>CRM</Label>
                <Input value={form.doctorCRM} onChange={(e) => update("doctorCRM", e.target.value)} placeholder="CRM-SP 000000" />
              </div>
            </div>
          </Card>

          {/* Documento */}
          <Card className="p-6 border-border/60">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-success" />
              </div>
              <div>
                <h3 className="font-semibold">Documentos</h3>
                <p className="text-xs text-muted-foreground">Texto exibido no rodapé das receitas</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Nota de rodapé</Label>
              <Textarea
                rows={3}
                value={form.footerNote}
                onChange={(e) => update("footerNote", e.target.value)}
              />
            </div>
          </Card>
        </div>

        {/* Preview lateral */}
        <div className="space-y-4">
          <Card className="p-0 border-border/60 overflow-hidden sticky top-6">
            <div className="bg-primary text-primary-foreground p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-foreground/15 flex items-center justify-center font-bold">
                  {form.name.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="font-bold truncate">{form.name || "Nome da clínica"}</p>
                  <p className="text-xs text-primary-foreground/80 truncate">CNPJ {form.cnpj || "—"}</p>
                </div>
              </div>
              <p className="text-xs text-primary-foreground/80 mt-3 truncate">{form.address}</p>
              <p className="text-xs text-primary-foreground/80 truncate">{form.phone}</p>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Receita de óculos</p>
                <p className="font-medium">Pré-visualização do cabeçalho</p>
              </div>
              <Separator />
              <div className="text-xs space-y-1">
                <p className="text-muted-foreground">Assinatura</p>
                <p className="font-semibold">{form.doctorName || "—"}</p>
                <p className="text-muted-foreground">{form.doctorCRM || "—"}</p>
              </div>
              <Separator />
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {form.name} · {form.footerNote}
              </p>
              <Button onClick={handlePreview} variant="outline" className="w-full">
                <Eye className="w-4 h-4 mr-2" />Baixar PDF de exemplo
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
