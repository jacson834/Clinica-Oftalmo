import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Activity, Eye, Stethoscope, ClipboardList, Glasses } from "lucide-react";
import { loadClinicSettings } from "@/lib/clinicSettings";
import type { UserRole } from "@/lib/mockData";

const roles: { value: UserRole; label: string; icon: any; desc: string }[] = [
  { value: "admin", label: "Administrador", icon: Activity, desc: "Acesso total" },
  { value: "medico", label: "Médico", icon: Stethoscope, desc: "Prontuários e agenda" },
  { value: "recepcao", label: "Recepção", icon: ClipboardList, desc: "Pacientes e agendamento" },
];

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("admin@oftalmocare.com");
  const [password, setPassword] = useState("demo");
  const [role, setRole] = useState<UserRole>("admin");
  const settings = loadClinicSettings();

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, role);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: brand panel */}
      <div className="hidden lg:flex relative gradient-primary text-primary-foreground p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <Eye className="absolute -right-20 -bottom-20 w-[500px] h-[500px]" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary-foreground/15 backdrop-blur flex items-center justify-center">
              <Glasses className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold">{settings.name || "OftalmoCare"}</span>
          </div>
        </div>
        <div className="relative space-y-6 max-w-md">
          <h2 className="text-4xl font-bold leading-tight">
            Cuidado oftalmológico, gestão sem complicação.
          </h2>
          <p className="text-primary-foreground/85 text-lg">
            Pacientes, agenda, prontuário eletrônico e financeiro — tudo em uma única plataforma moderna.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-6">
            {[
              { v: "+2.5k", l: "Pacientes" },
              { v: "98%", l: "Satisfação" },
              { v: "24/7", l: "Disponível" },
            ].map((s) => (
              <div key={s.l}>
                <p className="text-2xl font-bold">{s.v}</p>
                <p className="text-xs text-primary-foreground/70 uppercase tracking-wide">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-primary-foreground/60">© {new Date().getFullYear()} {settings.name || "OftalmoCare"} · LGPD compliant</div>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-background">
        <Card className="w-full max-w-md p-8 shadow-elegant border-border/60">
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Glasses className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">{settings.name || "OftalmoCare"}</span>
          </div>

          <h1 className="text-2xl font-bold mb-1">Bem-vindo de volta</h1>
          <p className="text-muted-foreground text-sm mb-6">Entre com suas credenciais para acessar o sistema.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Perfil de acesso</Label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const active = role === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border text-xs transition-base ${
                        active
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/40 text-muted-foreground"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-medium">{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>

            <Button type="submit" className="w-full" size="lg">Entrar</Button>

            <p className="text-xs text-center text-muted-foreground">
              Demo · use qualquer e-mail/senha para testar os perfis
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
