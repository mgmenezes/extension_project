import type { PIICategory, UserSettings } from '../../shared/types';
import { ALL_CATEGORIES } from '../../shared/types';
import { CATEGORY_LABELS } from '../../shared/messages';

export function SettingsPanel({
  settings,
  onToggle,
  disabled,
}: {
  settings: UserSettings | null;
  onToggle: (c: PIICategory) => void;
  disabled?: boolean;
}) {
  if (!settings) return <p className="text-sm text-slate-500">Carregando configurações…</p>;
  return (
    <fieldset className="space-y-2 rounded-lg border border-slate-200 bg-white p-3" disabled={disabled}>
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Tipos de PII
      </legend>
      {ALL_CATEGORIES.map((c) => {
        const on = settings.enabledCategories.includes(c);
        return (
          <label key={c} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={on}
              onChange={() => onToggle(c)}
              className="h-4 w-4 rounded border-slate-300 text-violet-700"
            />
            <span>{CATEGORY_LABELS[c]}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
