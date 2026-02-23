import { useState, useCallback } from 'react';
import { CVForm } from './components/CVForm';
import { CVPreview } from './components/CVPreview';
import { CVFormData } from './types/cv';
import { generateCV, hasFreeUsesRemaining, getRemainingFreeUses, incrementUseCount } from './services/cvService';
import './App.css';

export default function App() {
  const [cvContent, setCvContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidateName, setCandidateName] = useState('');
  const [remainingUses, setRemainingUses] = useState(getRemainingFreeUses());

  const handleGenerate = useCallback(async (formData: CVFormData) => {
    if (!hasFreeUsesRemaining()) return;

    setIsGenerating(true);
    setError(null);
    setCvContent('');
    setCandidateName(`${formData.prenom} ${formData.nom}`);

    incrementUseCount();
    setRemainingUses(getRemainingFreeUses());

    await generateCV(
      formData,
      (chunk) => setCvContent((prev) => prev + chunk),
      () => setIsGenerating(false),
      (err) => {
        setError(err);
        setIsGenerating(false);
      }
    );
  }, []);

  const canGenerate = remainingUses > 0;

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="header-brand">
            <span className="header-logo">📄</span>
            <div>
              <h1 className="header-title">Générateur de CV ATS</h1>
              <p className="header-subtitle">Optimisez votre CV pour passer les filtres automatiques des recruteurs</p>
            </div>
          </div>
          <div className="header-badge">
            <span className="badge-free">Gratuit</span>
            <span className="badge-powered">Propulsé par Claude AI</span>
          </div>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="error-banner">
          <span>⚠️</span>
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Main layout */}
      <main className="app-main">
        <aside className="panel panel-form">
          <CVForm
            onSubmit={handleGenerate}
            isGenerating={isGenerating}
            canGenerate={canGenerate}
            remainingUses={remainingUses}
          />
        </aside>

        <section className="panel panel-preview">
          <CVPreview
            content={cvContent}
            isGenerating={isGenerating}
            hasContent={cvContent.length > 0}
            candidateName={candidateName}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <span>ATS CV Generator • Powered by Claude Opus 4.6</span>
      </footer>
    </div>
  );
}
