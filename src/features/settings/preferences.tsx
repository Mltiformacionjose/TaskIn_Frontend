"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { LoadState } from "@/components/ui/load-state";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { useLoad } from "@/hooks/use-load";
import { saveShortcutsEnabled, shortcutsEnabled } from "@/lib/shortcuts";
import { readThemePreference, saveThemePreference, type ThemePreference } from "@/lib/theme";
import { getSettings, updateSettings } from "@/services/auth";
import { errorMessage } from "@/services/errors";
import type { Settings } from "@/types/api";

function NotificationsSwitch({ initial }: { initial: Settings }) {
  const [enabled, setEnabled] = useState(initial.notifications_enabled);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "danger" | "success"; text: string } | null>(null);

  const toggle = async () => {
    const next = !enabled;
    setPending(true);
    setMessage(null);
    try {
      const saved = await updateSettings({ notifications_enabled: next });
      setEnabled(saved.notifications_enabled);
      setMessage({ tone: "success", text: saved.notifications_enabled ? "Notificaciones activadas." : "Notificaciones desactivadas." });
    } catch (error) {
      setMessage({ tone: "danger", text: errorMessage(error) });
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      <Switch
        id="notifications"
        label="Activar notificaciones"
        hint="Control general para los avisos internos y los correos de asignación."
        checked={enabled}
        disabled={pending}
        onToggle={toggle}
      />
      <p className="mt-4 text-xs leading-normal text-muted">
        La recuperación de contraseña siempre se enviará, aunque desactives las notificaciones. Al volver a activarlas
        no se generarán avisos retroactivos.
      </p>
    </>
  );
}

/** WCAG 2.1.4: los atajos de una sola tecla se pueden desactivar. */
export function ShortcutsSetting() {
  const [enabled, setEnabled] = useState(shortcutsEnabled);
  const toggle = () => {
    saveShortcutsEnabled(!enabled);
    setEnabled(!enabled);
  };
  return (
    <Switch
      id="shortcuts"
      label="Atajos de una sola tecla"
      hint="Desactívalos si usas un lector de pantalla o control por voz y chocan con los suyos. Ctrl+K sigue funcionando."
      checked={enabled}
      onToggle={toggle}
    />
  );
}

const DUE_SOON_OPTIONS = [1, 2, 3, 5, 7, 10, 14];

/** RF-27: con cuántos días de antelación una tarea cuenta como «próxima a vencer». */
function DueSoonSetting({ initial }: { initial: Settings }) {
  const [days, setDays] = useState(initial.due_soon_days);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "danger" | "success"; text: string } | null>(null);
  const options = DUE_SOON_OPTIONS.includes(days) ? DUE_SOON_OPTIONS : [...DUE_SOON_OPTIONS, days].sort((a, b) => a - b);

  const change = async (next: number) => {
    const previous = days;
    setDays(next);
    setPending(true);
    setMessage(null);
    try {
      const saved = await updateSettings({ due_soon_days: next });
      setDays(saved.due_soon_days);
      setMessage({ tone: "success", text: "Antelación guardada." });
    } catch (error) {
      setDays(previous);
      setMessage({ tone: "danger", text: errorMessage(error) });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mt-5 border-t border-line pt-5">
      {message && <Alert tone={message.tone}>{message.text}</Alert>}
      <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3">
        <div className="min-w-0 flex-1 basis-60">
          <label htmlFor="due-soon-days" className="text-sm font-semibold">
            Antelación de «próximas a vencer»
          </label>
          <p id="due-soon-hint" className="mt-1 text-xs leading-normal text-muted">
            Las tareas que vencen hoy o en estos días aparecen en «Próximas tareas» del inicio.
          </p>
        </div>
        <select
          id="due-soon-days"
          aria-describedby="due-soon-hint"
          value={days}
          disabled={pending}
          onChange={(e) => change(Number(e.target.value))}
          className="rounded-lg border border-line bg-panel-2 px-3.5 py-2.5 text-sm text-fg outline-none focus-visible:border-accent disabled:opacity-60"
        >
          {options.map((value) => (
            <option key={value} value={value}>
              {value === 1 ? "1 día" : `${value} días`}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

const THEME_OPTIONS: { value: ThemePreference; label: string; glyph: string }[] = [
  { value: "system", label: "Sistema", glyph: "◐" },
  { value: "light", label: "Claro", glyph: "☀" },
  { value: "dark", label: "Oscuro", glyph: "☾" },
];

/** Mejora 12 (P-28): tema claro u oscuro, o el del sistema. Se guarda en este navegador. */
export function AppearanceSetting() {
  const [theme, setTheme] = useState<ThemePreference>(readThemePreference);
  const change = (next: ThemePreference) => {
    setTheme(next);
    saveThemePreference(next);
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="text-sm font-semibold">Tema</p>
        <p className="mt-1 text-xs leading-normal text-muted">
          «Sistema» sigue el modo claro u oscuro de tu dispositivo. Se guarda en este navegador.
        </p>
      </div>
      <Segmented label="Tema" options={THEME_OPTIONS} value={theme} onChange={change} />
    </div>
  );
}

/** Avisos y antelación: necesitan los ajustes guardados en la cuenta. */
export function NotificationSettings() {
  const { load, reload } = useLoad(getSettings);
  if (load.status !== "ready") return <LoadState load={load} loading="Cargando ajustes…" onRetry={reload} />;
  return (
    <>
      <NotificationsSwitch initial={load.data} />
      <DueSoonSetting initial={load.data} />
    </>
  );
}
