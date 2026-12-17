import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { db, get, ref, set } from "@/lib/firebase";

export const DEFAULT_SCHOOL_NAME = "SMP Negeri 1 Purbalingga";

interface SchoolSettings {
  schoolName: string;
  schoolLogo: string;
}

interface SchoolSettingsContextValue extends SchoolSettings {
  saveSchoolSettings: (settings: SchoolSettings) => Promise<void>;
}

const defaultSettings: SchoolSettings = {
  schoolName: DEFAULT_SCHOOL_NAME,
  schoolLogo: "",
};

const SchoolSettingsContext = createContext<SchoolSettingsContextValue | undefined>(undefined);

export const SchoolSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<SchoolSettings>(defaultSettings);

  useEffect(() => {
    get(ref(db, "setting"))
      .then((snapshot) => {
        if (!snapshot.exists()) return;
        const stored = snapshot.val() as { school_name?: string; school_logo?: string };
        setSettings({
          schoolName: stored.school_name?.trim() || DEFAULT_SCHOOL_NAME,
          schoolLogo: stored.school_logo || "",
        });
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    document.title = `CBT - ${settings.schoolName}`;
  }, [settings.schoolName]);

  const saveSchoolSettings = async (next: SchoolSettings) => {
    const normalized = {
      schoolName: next.schoolName.trim() || DEFAULT_SCHOOL_NAME,
      schoolLogo: next.schoolLogo,
    };
    await set(ref(db, "setting"), {
      school_name: normalized.schoolName,
      school_logo: normalized.schoolLogo,
    });
    setSettings(normalized);
  };

  return (
    <SchoolSettingsContext.Provider value={{ ...settings, saveSchoolSettings }}>
      {children}
    </SchoolSettingsContext.Provider>
  );
};

export const useSchoolSettings = () => {
  const context = useContext(SchoolSettingsContext);
  if (!context) throw new Error("useSchoolSettings must be within SchoolSettingsProvider");
  return context;
};