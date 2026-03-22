import { useCallback, useEffect, useState } from 'react';
import type { PIICategory, UserSettings } from '../../shared/types';
import { ALL_CATEGORIES } from '../../shared/types';
import { getSettings, saveSettings } from '../../shared/storage';

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const s = await getSettings();
      setSettings(s);
      setLoading(false);
    })();
  }, []);

  const toggleCategory = useCallback(
    async (cat: PIICategory) => {
      setSettings((prev) => {
        if (!prev) return prev;
        const has = prev.enabledCategories.includes(cat);
        const enabledCategories = has
          ? prev.enabledCategories.filter((c) => c !== cat)
          : [...prev.enabledCategories, cat];
        const next = { ...prev, enabledCategories };
        void saveSettings(next);
        return next;
      });
    },
    []
  );

  return { settings, loading, toggleCategory, setSettings };
}

export function settingsToScanConfig(settings: UserSettings | null) {
  return {
    enabledCategories: settings?.enabledCategories?.length ? settings.enabledCategories : [...ALL_CATEGORIES],
  };
}
