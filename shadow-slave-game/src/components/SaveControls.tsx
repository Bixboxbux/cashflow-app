'use client';

import { useRef, useState } from 'react';

const SAVE_KEY = 'nightmare-awakening-save';

/** Export / import manuel de la sauvegarde (§ pièges à éviter : localStorage
 *  est lié à ce navigateur ; un fichier JSON survit au changement d'appareil). */
export function SaveControls() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  function exportSave() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      setMessage('Aucune partie à sauvegarder.');
      return;
    }
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const date = new Date().toISOString().slice(0, 10);
    a.download = `nightmare-awakening-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Fichier de sauvegarde téléchargé.');
  }

  async function importSave(file: File) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed?.state?.character || !parsed?.state?.currentSceneId) {
        setMessage('Ce fichier n’est pas une sauvegarde valide.');
        return;
      }
      localStorage.setItem(SAVE_KEY, text);
      setMessage('Partie chargée. Rechargement…');
      setTimeout(() => window.location.reload(), 600);
    } catch {
      setMessage('Fichier illisible.');
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          onClick={exportSave}
          className="min-h-[44px] flex-1 rounded-lg border border-accent-deep px-4 py-3 text-accent transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Sauvegarder ma partie
        </button>
        <button
          onClick={() => inputRef.current?.click()}
          className="min-h-[44px] flex-1 rounded-lg border border-accent-deep px-4 py-3 text-accent transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Charger une partie
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) importSave(file);
          e.target.value = '';
        }}
      />
      {message && (
        <p aria-live="polite" className="text-sm text-muted">
          {message}
        </p>
      )}
      <p className="text-xs text-muted/80">
        Ta partie est enregistrée dans ce navigateur. Pour la retrouver sur un
        autre appareil, télécharge le fichier et charge-le là-bas.
      </p>
    </div>
  );
}
