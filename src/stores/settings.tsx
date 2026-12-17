import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getCustomBackground,
  removeCustomBackground,
  saveCustomBackground,
} from "@/utils/customBackgroundStorage";

export type AquaAccentId =
  | "blue"
  | "graphite"
  | "grape"
  | "tangerine"
  | "lime";

export const AQUA_ACCENTS: Record<
  AquaAccentId,
  { label: string; color: string }
> = {
  blue: { label: "Aqua Blue", color: "#2f7de0" },
  graphite: { label: "Graphite", color: "#6e7681" },
  grape: { label: "Grape", color: "#8b5cf6" },
  tangerine: { label: "Tangerine", color: "#e8702a" },
  lime: { label: "Bondi Green", color: "#2da44e" },
};

export type DesktopWallpaper = "wave" | "dots" | "pinstripe" | "custom-image";
export type ImageSource = "url" | "local";
export type DownloadMode = "direct" | "lanzou";

export interface AppSettings {
  accent: AquaAccentId;
  wallpaper: DesktopWallpaper;
  imageSource: ImageSource;
  imageUrl: string;
  imageBlur: number;
  imageOpacity: number;
  enableAquaCursor: boolean;
  neverShowWarningDialog: boolean;
  downloadMode: DownloadMode;
}

const DEFAULT_SETTINGS: AppSettings = {
  accent: "blue",
  wallpaper: "wave",
  imageSource: "url",
  imageUrl: "/szm.webp",
  imageBlur: 0,
  imageOpacity: 0.85,
  enableAquaCursor: true,
  neverShowWarningDialog: false,
  downloadMode: "lanzou",
};

const STORAGE_KEY = "sfs-aqua-settings";

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface SettingsContextValue {
  settings: AppSettings;
  localImageObjectUrl: string | null;
  updateSettings: (patch: Partial<AppSettings>) => void;
  uploadLocalBackground: (file: File) => Promise<void>;
  clearLocalBackground: () => Promise<void>;
  resetSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [localImageObjectUrl, setLocalImageObjectUrl] = useState<string | null>(
    null,
  );

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Apply Aqua accent CSS var
  useEffect(() => {
    const hex = AQUA_ACCENTS[settings.accent]?.color ?? "#2f7de0";
    document.documentElement.style.setProperty("--aqua-accent", hex);
  }, [settings.accent]);

  // Load local background from IndexedDB if needed
  useEffect(() => {
    let active = true;
    let urlToRevoke: string | null = null;
    if (settings.wallpaper === "custom-image" && settings.imageSource === "local") {
      getCustomBackground()
        .then((blob) => {
          if (!active || !blob) return;
          const url = URL.createObjectURL(blob);
          urlToRevoke = url;
          setLocalImageObjectUrl(url);
        })
        .catch(() => {
          // ignore
        });
    } else {
      setLocalImageObjectUrl(null);
    }
    return () => {
      active = false;
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
    };
  }, [settings.wallpaper, settings.imageSource]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const uploadLocalBackground = useCallback(async (file: File) => {
    await saveCustomBackground(file);
    const url = URL.createObjectURL(file);
    setLocalImageObjectUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setSettings((prev) => ({
      ...prev,
      wallpaper: "custom-image",
      imageSource: "local",
    }));
  }, []);

  const clearLocalBackground = useCallback(async () => {
    await removeCustomBackground();
    setLocalImageObjectUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setSettings((prev) => ({
      ...prev,
      imageSource: "url",
      imageUrl: "/szm.webp",
    }));
  }, []);

  const resetSettings = useCallback(async () => {
    await removeCustomBackground();
    setLocalImageObjectUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      settings,
      localImageObjectUrl,
      updateSettings,
      uploadLocalBackground,
      clearLocalBackground,
      resetSettings,
    }),
    [
      settings,
      localImageObjectUrl,
      updateSettings,
      uploadLocalBackground,
      clearLocalBackground,
      resetSettings,
    ],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
