# 👁️ OftalmoCare - Gestão para Clínicas Oftalmológicas

OftalmoCare é uma aplicação Single Page Application (SPA) moderna, responsiva e completa para a gestão de clínicas e consultórios oftalmológicos. O sistema foi projetado com foco em usabilidade (UX/UI), agilidade no atendimento e organização de prontuários.

## ✨ Funcionalidades Principais

- **📊 Dashboard Analítico**: Visão geral da clínica com estatísticas de pacientes, faturamento mensal (gráfico dinâmico), distribuição de consultas por especialidade e agenda do dia.
- **👥 Gestão de Pacientes**: Cadastro completo com máscaras automáticas (CPF, Telefone), validação robusta de dados, cálculo de idade automático e integração com o WhatsApp via 1 clique.
- **📝 Prontuário Eletrônico (Oftalmologia)**: Histórico médico segregado, suporte a anotações clínicas, registro detalhado de refração (Olho Direito/Esquerdo: Esférico, Cilíndrico, Eixo, Acuidade, Tonometria), Fundoscopia e Campo Visual.
- **🖨️ Geração de Receitas em PDF**: Exportação instantânea da prescrição oftalmológica do paciente em formato PDF, com layout profissional, logo e cabeçalho dinâmicos baseados nas configurações.
- **📅 Agenda Inteligente**: Controle de consultas com filtro por médicos, status da consulta e categorização por cores.
- **💰 Controle Financeiro**: Registro de faturas (particulares e convênios), controle de pagamentos (pago, pendente, atrasado) e máscaras para moeda local (BRL).
- **⚙️ Configurações e Backup**: Personalização do nome, logo e médico responsável da clínica, com opções vitais de Exportar/Importar Banco de Dados (JSON).

## 🚀 Tecnologias Utilizadas

O projeto foi construído com as melhores e mais modernas ferramentas do ecossistema JavaScript/TypeScript:

- **React 18** + **Vite**
- **TypeScript** (Tipagem estática e segurança)
- **Tailwind CSS** + **shadcn/ui** (Estilização avançada, acessível e responsiva)
- **React Hook Form** + **Zod** (Gerenciamento e validação de formulários)
- **@tanstack/react-query** (Gerenciamento de estado de servidor / Fetching)
- **Recharts** (Visualização de dados)
- **jsPDF** (Geração de documentos em PDF)
- **JSON-Server** (Mock backend / API local)
- **Lucide React** (Ícones)

## 💻 Como rodar o projeto localmente

O projeto utiliza o `json-server` para simular um banco de dados real em sua rede local. Portanto, você precisará de **dois terminais** abertos.

### 1. Instale as dependências
```bash
npm install
```

### 2. Inicie o Banco de Dados (Terminal 1)
Rodando no host `0.0.0.0` para permitir acesso de outros dispositivos (como seu celular) na mesma rede Wi-Fi:
```bash
npx json-server db.json --port 3001 --host 0.0.0.0
```

### 3. Inicie a Aplicação Frontend (Terminal 2)
```bash
npm run dev -- --host
```

Acesse a aplicação no navegador através do endereço `http://localhost:5173` ou pelo IP da sua máquina listado no terminal.

## 🔒 Perfis de Acesso (Demo)
O sistema possui uma tela de Login inicial que suporta os seguintes perfis demonstrativos:
- **Administrador** (Acesso total)
- **Médico** (Prontuários e agenda)
- **Recepção** (Pacientes e agendamento)

---

Desenvolvido com 🩵 e foco em acessibilidade e modernidade.
