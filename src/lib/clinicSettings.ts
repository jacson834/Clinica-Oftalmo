import { useEffect, useState } from "react";

export interface ClinicSettings {
  name: string;
  cnpj: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  doctorName: string;
  doctorCRM: string;
  footerNote: string;
}

export const DEFAULT_SETTINGS: ClinicSettings = {
  name: "OftalmoCare",
  cnpj: "00.000.000/0001-00",
  address: "Av. Paulista, 1000 - São Paulo/SP",
  phone: "(11) 4000-0000",
  email: "contato@oftalmocare.com.br",
  website: "www.oftalmocare.com.br",
  doctorName: "Dra. Helena Martins",
  doctorCRM: "CRM-SP 123456",
  footerNote: "Receita válida por 12 meses conforme Resolução CFM nº 2.227/2018",
};

const STORAGE_KEY = "oftalmocare_clinic_settings";

export function loadClinicSettings(): ClinicSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveClinicSettings(s: ClinicSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent("clinic-settings-updated"));
}

export function useClinicSettings() {
  const [settings, setSettings] = useState<ClinicSettings>(() => loadClinicSettings());

  useEffect(() => {
    const handler = () => setSettings(loadClinicSettings());
    window.addEventListener("clinic-settings-updated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("clinic-settings-updated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  return settings;
}
