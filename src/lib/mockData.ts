export type UserRole = "admin" | "medico" | "recepcao";

export interface Patient {
  id: string;
  name: string;
  cpf: string;
  birthDate: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  history: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  crm: string;
  specialty: string;
  schedule: string;
  avatar?: string;
}

export type AppointmentStatus = "agendado" | "confirmado" | "cancelado" | "realizado";
export type AppointmentType = "rotina" | "emergencia" | "retorno";

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string; // ISO
  type: AppointmentType;
  status: AppointmentStatus;
  notes?: string;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorName: string;
  date: string;
  notes: string;
  prescription: string;
  // Oftalmo
  acuityOD: string;
  acuityOE: string;
  refractionOD: { sph: string; cyl: string; axis: string };
  refractionOE: { sph: string; cyl: string; axis: string };
  tonometryOD: string;
  tonometryOE: string;
  fundoscopy: string;
  visualField: string;
}

export interface Invoice {
  id: string;
  patientName: string;
  service: string;
  amount: number;
  paymentType: "particular" | "convenio";
  insurer?: string;
  status: "pago" | "pendente" | "atrasado";
  date: string;
}

export const doctors: Doctor[] = [
  { id: "d1", name: "Dra. Helena Martins", crm: "CRM-SP 123456", specialty: "Retina", schedule: "Seg-Sex 08:00-17:00" },
  { id: "d2", name: "Dr. Rafael Souza", crm: "CRM-SP 234567", specialty: "Catarata", schedule: "Seg-Qua-Sex 09:00-18:00" },
  { id: "d3", name: "Dra. Beatriz Lima", crm: "CRM-SP 345678", specialty: "Glaucoma", schedule: "Ter-Qui 08:00-16:00" },
  { id: "d4", name: "Dr. Marcos Pereira", crm: "CRM-SP 456789", specialty: "Oftalmopediatria", schedule: "Seg-Sex 13:00-19:00" },
];

export const patients: Patient[] = [
  { id: "p1", name: "Ana Carolina Ferreira", cpf: "123.456.789-00", birthDate: "1985-03-12", phone: "(11) 3456-7890", whatsapp: "(11) 98765-4321", email: "ana@email.com", address: "Rua das Flores, 123 - São Paulo/SP", history: "Hipertensão controlada. Histórico familiar de glaucoma.", createdAt: "2024-01-15" },
  { id: "p2", name: "Bruno Alves Santos", cpf: "234.567.890-11", birthDate: "1978-07-22", phone: "(11) 3567-8901", whatsapp: "(11) 99876-5432", email: "bruno@email.com", address: "Av. Paulista, 1000 - São Paulo/SP", history: "Diabetes tipo 2. Cirurgia de catarata em 2022.", createdAt: "2024-02-10" },
  { id: "p3", name: "Camila Rodrigues", cpf: "345.678.901-22", birthDate: "1992-11-05", phone: "(11) 3678-9012", whatsapp: "(11) 97654-3210", email: "camila@email.com", address: "Rua Augusta, 500 - São Paulo/SP", history: "Sem comorbidades.", createdAt: "2024-03-05" },
  { id: "p4", name: "Diego Costa", cpf: "456.789.012-33", birthDate: "1965-05-30", phone: "(11) 3789-0123", whatsapp: "(11) 96543-2109", email: "diego@email.com", address: "Rua Oscar Freire, 200 - São Paulo/SP", history: "Glaucoma em acompanhamento. Uso de colírio diário.", createdAt: "2023-11-20" },
  { id: "p5", name: "Eduarda Mendes", cpf: "567.890.123-44", birthDate: "2001-09-18", phone: "(11) 3890-1234", whatsapp: "(11) 95432-1098", email: "eduarda@email.com", address: "Rua Haddock Lobo, 300 - São Paulo/SP", history: "Miopia progressiva.", createdAt: "2024-04-12" },
  { id: "p6", name: "Fernando Oliveira", cpf: "678.901.234-55", birthDate: "1955-12-01", phone: "(11) 3901-2345", whatsapp: "(11) 94321-0987", email: "fernando@email.com", address: "Rua Bela Cintra, 800 - São Paulo/SP", history: "Catarata bilateral. Aguardando cirurgia.", createdAt: "2024-05-08" },
];

const today = new Date();
const iso = (d: Date) => d.toISOString();
const at = (h: number, m = 0, dayOffset = 0) => {
  const d = new Date(today);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return iso(d);
};

export const appointments: Appointment[] = [
  { id: "a1", patientId: "p1", patientName: "Ana Carolina Ferreira", doctorId: "d1", doctorName: "Dra. Helena Martins", date: at(9, 0), type: "rotina", status: "confirmado" },
  { id: "a2", patientId: "p2", patientName: "Bruno Alves Santos", doctorId: "d2", doctorName: "Dr. Rafael Souza", date: at(10, 30), type: "retorno", status: "confirmado" },
  { id: "a3", patientId: "p3", patientName: "Camila Rodrigues", doctorId: "d1", doctorName: "Dra. Helena Martins", date: at(11, 0), type: "rotina", status: "agendado" },
  { id: "a4", patientId: "p4", patientName: "Diego Costa", doctorId: "d3", doctorName: "Dra. Beatriz Lima", date: at(14, 0), type: "retorno", status: "realizado" },
  { id: "a5", patientId: "p5", patientName: "Eduarda Mendes", doctorId: "d4", doctorName: "Dr. Marcos Pereira", date: at(15, 30), type: "rotina", status: "confirmado" },
  { id: "a6", patientId: "p6", patientName: "Fernando Oliveira", doctorId: "d2", doctorName: "Dr. Rafael Souza", date: at(16, 0), type: "emergencia", status: "agendado" },
  { id: "a7", patientId: "p1", patientName: "Ana Carolina Ferreira", doctorId: "d1", doctorName: "Dra. Helena Martins", date: at(9, 0, 1), type: "retorno", status: "agendado" },
  { id: "a8", patientId: "p3", patientName: "Camila Rodrigues", doctorId: "d3", doctorName: "Dra. Beatriz Lima", date: at(10, 0, 1), type: "rotina", status: "confirmado" },
  { id: "a9", patientId: "p2", patientName: "Bruno Alves Santos", doctorId: "d2", doctorName: "Dr. Rafael Souza", date: at(11, 30, 2), type: "rotina", status: "agendado" },
  { id: "a10", patientId: "p5", patientName: "Eduarda Mendes", doctorId: "d4", doctorName: "Dr. Marcos Pereira", date: at(14, 0, 3), type: "retorno", status: "confirmado" },
];

export const medicalRecords: MedicalRecord[] = [
  {
    id: "r1", patientId: "p1", doctorName: "Dra. Helena Martins", date: "2024-09-10",
    notes: "Paciente relata leve embaçamento ao final do dia. Pressão intraocular normal.",
    prescription: "Colírio lubrificante 1 gota 4x/dia em ambos os olhos.",
    acuityOD: "20/25", acuityOE: "20/20",
    refractionOD: { sph: "-1.25", cyl: "-0.50", axis: "180" },
    refractionOE: { sph: "-1.00", cyl: "-0.25", axis: "175" },
    tonometryOD: "14 mmHg", tonometryOE: "13 mmHg",
    fundoscopy: "Retina aplicada, mácula sem alterações.",
    visualField: "Sem alterações relevantes.",
  },
  {
    id: "r2", patientId: "p4", doctorName: "Dra. Beatriz Lima", date: "2024-08-22",
    notes: "Acompanhamento de glaucoma. Boa adesão ao tratamento.",
    prescription: "Manter Latanoprosta 0,005% 1 gota à noite OD/OE.",
    acuityOD: "20/30", acuityOE: "20/25",
    refractionOD: { sph: "+0.50", cyl: "-0.75", axis: "90" },
    refractionOE: { sph: "+0.25", cyl: "-0.50", axis: "85" },
    tonometryOD: "16 mmHg", tonometryOE: "15 mmHg",
    fundoscopy: "Escavação papilar 0.6 OD, 0.5 OE.",
    visualField: "Defeito arqueado superior leve OD.",
  },
];

export const invoices: Invoice[] = [
  { id: "i1", patientName: "Ana Carolina Ferreira", service: "Consulta de rotina", amount: 350, paymentType: "particular", status: "pago", date: "2024-09-10" },
  { id: "i2", patientName: "Bruno Alves Santos", service: "Retorno + exame", amount: 0, paymentType: "convenio", insurer: "Bradesco Saúde", status: "pago", date: "2024-09-12" },
  { id: "i3", patientName: "Camila Rodrigues", service: "Mapeamento de retina", amount: 450, paymentType: "particular", status: "pendente", date: "2024-09-15" },
  { id: "i4", patientName: "Diego Costa", service: "Campo visual", amount: 280, paymentType: "convenio", insurer: "SulAmérica", status: "pago", date: "2024-09-18" },
  { id: "i5", patientName: "Eduarda Mendes", service: "Consulta de rotina", amount: 350, paymentType: "particular", status: "atrasado", date: "2024-08-22" },
  { id: "i6", patientName: "Fernando Oliveira", service: "Avaliação pré-op catarata", amount: 600, paymentType: "particular", status: "pago", date: "2024-09-20" },
];

// Charts data
export const monthlyRevenue = [
  { month: "Mai", value: 32400 },
  { month: "Jun", value: 38900 },
  { month: "Jul", value: 41200 },
  { month: "Ago", value: 39800 },
  { month: "Set", value: 47600 },
  { month: "Out", value: 52300 },
];

export const appointmentsBySpecialty = [
  { name: "Retina", value: 38 },
  { name: "Catarata", value: 27 },
  { name: "Glaucoma", value: 19 },
  { name: "Pediátrica", value: 16 },
];
