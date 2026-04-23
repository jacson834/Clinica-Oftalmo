import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { patients as initialPatients, type Patient } from "@/lib/mockData";
import { Plus, Search, Phone, MessageCircle, Mail, Upload, FileText, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const applyCpfMask = (value: string) => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})/, "$1-$2")
    .replace(/(-\d{2})\d+?$/, "$1");
};

const applyPhoneMask = (value: string) => {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{4,5})(\d{4}).*/, "$1-$2");
};

const displayHiddenCpf = (cpf: string) => {
  if (!cpf) return "";
  const digits = cpf.replace(/\D/g, "");
  if (digits.length !== 11) return cpf;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.***-**`;
};

const formatDateBR = (dateString: string) => {
  if (!dateString) return "";
  const parts = dateString.split("-");
  if (parts.length !== 3) return dateString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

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

const patientSchema = z.object({
  name: z.string().min(3, "O nome deve ter no mínimo 3 caracteres"),
  cpf: z.string().min(11, "CPF inválido").max(14, "CPF inválido"),
  birthDate: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().email("E-mail inválido").or(z.literal("")).optional(),
  address: z.string().optional(),
  history: z.string().optional(),
});

type PatientFormValues = z.infer<typeof patientSchema>;

const extraPatients: Patient[] = [
  { id: "ext1", name: "Mariana Costa", cpf: "123.456.789-00", birthDate: "1992-05-14", phone: "(11) 99999-1111", whatsapp: "(11) 99999-1111", email: "mariana.costa@email.com", address: "Av. Paulista, 1000", history: "Astigmatismo leve.", createdAt: "2023-06-15" },
  { id: "ext2", name: "Rafael Almeida", cpf: "234.567.890-11", birthDate: "1985-10-22", phone: "(21) 98888-2222", whatsapp: "(21) 98888-2222", email: "rafael.almeida@email.com", address: "Rua das Flores, 123", history: "Histórico familiar de glaucoma.", createdAt: "2023-07-20" },
  { id: "ext3", name: "Beatriz Lima", cpf: "345.678.901-22", birthDate: "2001-03-08", phone: "(31) 97777-3333", whatsapp: "(31) 97777-3333", email: "bia.lima@email.com", address: "Praça da Sé, 45", history: "Miopia (-2.00 OD, -2.50 OE).", createdAt: "2023-08-05" },
  { id: "ext4", name: "Fernando Santos", cpf: "456.789.012-33", birthDate: "1978-11-30", phone: "(41) 96666-4444", whatsapp: "(41) 96666-4444", email: "fernando.santos@email.com", address: "Av. Afonso Pena, 88", history: "Presbiopia. Usuário de óculos para leitura.", createdAt: "2023-09-12" },
  { id: "ext5", name: "Camila Rocha", cpf: "567.890.123-44", birthDate: "1995-07-19", phone: "(51) 95555-5555", whatsapp: "(51) 95555-5555", email: "camila.rocha@email.com", address: "Rua XV de Novembro, 500", history: "Olho seco. Usuária de lentes de contato.", createdAt: "2023-10-01" },
  { id: "ext6", name: "Lucas Mendes", cpf: "678.901.234-55", birthDate: "1988-02-25", phone: "(61) 94444-6666", whatsapp: "(61) 94444-6666", email: "lucas.mendes@email.com", address: "Rua Direita, 200", history: "Cirurgia refrativa (LASIK) em 2015.", createdAt: "2023-11-10" }
];

export default function Patients() {
  const queryClient = useQueryClient();
  
  // O segredo para funcionar na rede: pega o IP atual do dispositivo hospedeiro!
  const API_URL = `http://${window.location.hostname}:3001/patients`;

  const { data: patients = [] } = useQuery<Patient[]>({
    queryKey: ["patients"],
    queryFn: async () => {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Erro na API");
      return res.json();
    },
  });

  const createPatient = useMutation({
    mutationFn: async (newP: Patient) => fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newP) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patients"] }),
  });

  const updatePatient = useMutation({
    mutationFn: async (p: Patient) => fetch(`${API_URL}/${p.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patients"] }),
  });
  
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: "", cpf: "", birthDate: "", phone: "", whatsapp: "", email: "", address: "", history: "",
    },
  });

  const filtered = patients
    .filter((p) => [p.name, p.cpf, p.email].some((f) => f?.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleEdit = (p: Patient) => {
    setEditingPatient(p);
    form.reset({
      name: p.name,
      cpf: p.cpf,
      birthDate: p.birthDate,
      phone: p.phone,
      whatsapp: p.whatsapp,
      email: p.email,
      address: p.address,
      history: p.history,
    });
    setOpen(true);
  };

  const onSubmit = (data: PatientFormValues) => {
    if (editingPatient) {
      updatePatient.mutate({ ...editingPatient, ...data } as Patient);
      toast.success("Cadastro atualizado com sucesso");
    } else {
      const newP: Patient = {
        id: `p${Date.now()}`,
        ...data,
        birthDate: data.birthDate || "",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      createPatient.mutate(newP);
      toast.success("Paciente cadastrado com sucesso");
    }
    form.reset();
    setEditingPatient(null);
    setOpen(false);
  };

  return (
    <>
      <PageHeader
        title="Pacientes"
        description={`${patients.length} pacientes cadastrados`}
        actions={
          <Dialog open={open} onOpenChange={(isOpen) => {
            setOpen(isOpen);
            if (!isOpen) {
              form.reset();
              setEditingPatient(null);
            }
          }}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />Novo paciente</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <DialogHeader><DialogTitle>{editingPatient ? "Editar paciente" : "Cadastrar paciente"}</DialogTitle></DialogHeader>
                  <div className="grid grid-cols-2 gap-4 py-4">
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Nome completo *</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="cpf" render={({ field }) => (
                      <FormItem>
                        <FormLabel>CPF *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="000.000.000-00"
                            {...field}
                            onChange={(e) => field.onChange(applyCpfMask(e.target.value))}
                            maxLength={14}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="birthDate" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data de nascimento</FormLabel>
                        <FormControl><Input type="date" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefone</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => field.onChange(applyPhoneMask(e.target.value))}
                            maxLength={15}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="whatsapp" render={({ field }) => (
                      <FormItem>
                        <FormLabel>WhatsApp</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            onChange={(e) => field.onChange(applyPhoneMask(e.target.value))}
                            maxLength={15}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>E-mail</FormLabel>
                        <FormControl><Input type="email" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="address" render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Endereço</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="history" render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Histórico médico</FormLabel>
                        <FormControl><Textarea rows={3} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="col-span-2 space-y-2">
                      <FormLabel>Documentos</FormLabel>
                      <div className="border-2 border-dashed border-border rounded-lg p-6 text-center text-sm text-muted-foreground hover:border-primary/40 transition-base cursor-pointer">
                        <Upload className="w-6 h-6 mx-auto mb-2" />
                        Clique ou arraste arquivos (RG, CPF, convênio)
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                    <Button type="submit">{editingPatient ? "Salvar alterações" : "Cadastrar"}</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="relative mb-6 max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar por nome, CPF ou e-mail..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <Card key={p.id} className="p-5 hover:shadow-elegant transition-base border-border/60">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-12 h-12 rounded-full gradient-accent flex items-center justify-center text-accent-foreground font-semibold shrink-0">
                {p.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold truncate">{p.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {displayHiddenCpf(p.cpf)}{p.birthDate && ` · ${formatDateBR(p.birthDate)} (${calculateAge(p.birthDate)})`}
                </p>
              </div>
            </div>
            <div className="space-y-1.5 text-sm text-muted-foreground mb-4">
              <p className="flex items-center gap-2 truncate"><Phone className="w-3.5 h-3.5" />{p.phone}</p>
              <p className="flex items-center gap-2 truncate"><MessageCircle className="w-3.5 h-3.5" />{p.whatsapp}</p>
              <p className="flex items-center gap-2 truncate"><Mail className="w-3.5 h-3.5" />{p.email}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="flex-1 min-w-[100px]" onClick={() => {
                if (!p.whatsapp && !p.phone) {
                  toast.error("Paciente sem telefone/WhatsApp cadastrado.");
                  return;
                }
                const phone = (p.whatsapp || p.phone || "").replace(/\D/g, "");
                const msg = `Olá, ${p.name.split(" ")[0]}! Aqui é da clínica. Como podemos ajudar?`;
                window.open(`https://wa.me/55${phone}?text=${encodeURIComponent(msg)}`, '_blank');
              }}>
                <MessageCircle className="w-3.5 h-3.5 mr-1 text-success" />WhatsApp
              </Button>
              <Button asChild variant="outline" size="sm" className="flex-1 min-w-[100px]">
                <Link to={`/prontuarios/${p.id}`}><FileText className="w-3.5 h-3.5 mr-1" />Prontuário</Link>
              </Button>
              <Button variant="outline" size="sm" className="flex-1 min-w-[80px]" onClick={() => handleEdit(p)}>
                <Edit className="w-3.5 h-3.5 mr-1" />Editar
              </Button>
            </div>
          </Card>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-center text-muted-foreground py-12">Nenhum paciente encontrado.</p>}
    </>
  );
}
