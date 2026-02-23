import React, { useState } from 'react';
import { CVFormData, Experience, Formation } from '../types/cv';

interface CVFormProps {
  onSubmit: (data: CVFormData) => void;
  isGenerating: boolean;
  canGenerate: boolean;
  remainingUses: number;
}

type Tab = 'personal' | 'experiences' | 'skills' | 'education';

const newExperience = (): Experience => ({
  id: crypto.randomUUID(),
  poste: '',
  entreprise: '',
  dateDebut: '',
  dateFin: '',
  enPoste: false,
  description: '',
});

const newFormation = (): Formation => ({
  id: crypto.randomUUID(),
  diplome: '',
  etablissement: '',
  annee: '',
  mention: '',
});

const initialData: CVFormData = {
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  localisation: '',
  linkedin: '',
  posteVise: '',
  secteurActivite: '',
  resumeProfessionnel: '',
  experiences: [newExperience()],
  competencesTechniques: '',
  competencesGenerales: '',
  formations: [newFormation()],
  langues: '',
  certifications: '',
};

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'personal', label: 'Profil', icon: '👤' },
  { id: 'experiences', label: 'Expériences', icon: '💼' },
  { id: 'skills', label: 'Compétences', icon: '🛠' },
  { id: 'education', label: 'Formation', icon: '🎓' },
];

export const CVForm: React.FC<CVFormProps> = ({
  onSubmit,
  isGenerating,
  canGenerate,
  remainingUses,
}) => {
  const [data, setData] = useState<CVFormData>(initialData);
  const [activeTab, setActiveTab] = useState<Tab>('personal');

  const set = (field: keyof CVFormData, value: string) =>
    setData((prev) => ({ ...prev, [field]: value }));

  // ── Experiences ──────────────────────────────────────────────
  const setExp = (id: string, field: keyof Experience, value: string | boolean) => {
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) =>
        e.id === id ? { ...e, [field]: value } : e
      ),
    }));
  };

  const addExp = () =>
    setData((prev) => ({ ...prev, experiences: [...prev.experiences, newExperience()] }));

  const removeExp = (id: string) =>
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((e) => e.id !== id),
    }));

  // ── Formations ───────────────────────────────────────────────
  const setForm = (id: string, field: keyof Formation, value: string) => {
    setData((prev) => ({
      ...prev,
      formations: prev.formations.map((f) =>
        f.id === id ? { ...f, [field]: value } : f
      ),
    }));
  };

  const addForm = () =>
    setData((prev) => ({ ...prev, formations: [...prev.formations, newFormation()] }));

  const removeForm = (id: string) =>
    setData((prev) => ({
      ...prev,
      formations: prev.formations.filter((f) => f.id !== id),
    }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(data);
  };

  const isFormValid = data.prenom.trim() && data.nom.trim() && data.posteVise.trim();

  return (
    <form onSubmit={handleSubmit} className="cv-form">
      {/* Tab navigation */}
      <div className="form-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── Tab: Profil ───────────────────────────────────────── */}
      {activeTab === 'personal' && (
        <div className="tab-content">
          <div className="section-title">Informations personnelles</div>

          <div className="field-row">
            <div className="field-group">
              <label>Prénom *</label>
              <input
                type="text"
                value={data.prenom}
                onChange={(e) => set('prenom', e.target.value)}
                placeholder="Marie"
                required
              />
            </div>
            <div className="field-group">
              <label>Nom *</label>
              <input
                type="text"
                value={data.nom}
                onChange={(e) => set('nom', e.target.value)}
                placeholder="Dupont"
                required
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field-group">
              <label>Email *</label>
              <input
                type="email"
                value={data.email}
                onChange={(e) => set('email', e.target.value)}
                placeholder="marie.dupont@email.com"
              />
            </div>
            <div className="field-group">
              <label>Téléphone</label>
              <input
                type="tel"
                value={data.telephone}
                onChange={(e) => set('telephone', e.target.value)}
                placeholder="06 12 34 56 78"
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field-group">
              <label>Localisation</label>
              <input
                type="text"
                value={data.localisation}
                onChange={(e) => set('localisation', e.target.value)}
                placeholder="Paris, Île-de-France"
              />
            </div>
            <div className="field-group">
              <label>LinkedIn</label>
              <input
                type="url"
                value={data.linkedin}
                onChange={(e) => set('linkedin', e.target.value)}
                placeholder="linkedin.com/in/marie-dupont"
              />
            </div>
          </div>

          <div className="section-title" style={{ marginTop: '1.5rem' }}>
            Poste visé
          </div>

          <div className="field-group">
            <label>Poste visé *</label>
            <input
              type="text"
              value={data.posteVise}
              onChange={(e) => set('posteVise', e.target.value)}
              placeholder="Chef de projet digital, Développeur Full-Stack…"
              required
            />
          </div>

          <div className="field-group">
            <label>Secteur d'activité</label>
            <input
              type="text"
              value={data.secteurActivite}
              onChange={(e) => set('secteurActivite', e.target.value)}
              placeholder="Tech, Finance, Santé, Marketing…"
            />
          </div>

          <div className="field-group">
            <label>Résumé professionnel</label>
            <textarea
              value={data.resumeProfessionnel}
              onChange={(e) => set('resumeProfessionnel', e.target.value)}
              placeholder="Décrivez votre profil en 2-3 phrases. L'IA va l'optimiser avec les mots-clés du poste visé."
              rows={4}
            />
          </div>
        </div>
      )}

      {/* ── Tab: Expériences ──────────────────────────────────── */}
      {activeTab === 'experiences' && (
        <div className="tab-content">
          <div className="section-title">Expériences professionnelles</div>
          <p className="section-hint">
            Ajoutez vos expériences. L'IA les enrichira avec les mots-clés ATS adaptés.
          </p>

          {data.experiences.map((exp, idx) => (
            <div key={exp.id} className="card-entry">
              <div className="card-entry-header">
                <span className="entry-number">Expérience {idx + 1}</span>
                {data.experiences.length > 1 && (
                  <button
                    type="button"
                    className="btn-remove"
                    onClick={() => removeExp(exp.id)}
                    title="Supprimer cette expérience"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label>Titre du poste</label>
                  <input
                    type="text"
                    value={exp.poste}
                    onChange={(e) => setExp(exp.id, 'poste', e.target.value)}
                    placeholder="Responsable Marketing"
                  />
                </div>
                <div className="field-group">
                  <label>Entreprise</label>
                  <input
                    type="text"
                    value={exp.entreprise}
                    onChange={(e) => setExp(exp.id, 'entreprise', e.target.value)}
                    placeholder="Acme Corp"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label>Date de début</label>
                  <input
                    type="month"
                    value={exp.dateDebut}
                    onChange={(e) => setExp(exp.id, 'dateDebut', e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label>Date de fin</label>
                  <input
                    type="month"
                    value={exp.dateFin}
                    onChange={(e) => setExp(exp.id, 'dateFin', e.target.value)}
                    disabled={exp.enPoste}
                  />
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={exp.enPoste}
                      onChange={(e) => setExp(exp.id, 'enPoste', e.target.checked)}
                    />
                    Poste actuel
                  </label>
                </div>
              </div>

              <div className="field-group">
                <label>Description des missions</label>
                <textarea
                  value={exp.description}
                  onChange={(e) => setExp(exp.id, 'description', e.target.value)}
                  placeholder="Décrivez vos missions, réalisations et résultats. L'IA les reformulera avec des verbes d'action et des chiffres."
                  rows={4}
                />
              </div>
            </div>
          ))}

          <button type="button" className="btn-add" onClick={addExp}>
            + Ajouter une expérience
          </button>
        </div>
      )}

      {/* ── Tab: Compétences ──────────────────────────────────── */}
      {activeTab === 'skills' && (
        <div className="tab-content">
          <div className="section-title">Compétences</div>
          <p className="section-hint">
            L'IA complètera vos compétences avec les mots-clés techniques du poste "{data.posteVise || 'visé'}".
          </p>

          <div className="field-group">
            <label>Compétences techniques</label>
            <textarea
              value={data.competencesTechniques}
              onChange={(e) => set('competencesTechniques', e.target.value)}
              placeholder="Python, React, SQL, Gestion de projet, Adobe Suite…"
              rows={3}
            />
          </div>

          <div className="field-group">
            <label>Compétences comportementales (soft skills)</label>
            <textarea
              value={data.competencesGenerales}
              onChange={(e) => set('competencesGenerales', e.target.value)}
              placeholder="Leadership, Communication, Esprit d'équipe, Adaptabilité…"
              rows={3}
            />
          </div>

          <div className="field-group">
            <label>Langues</label>
            <input
              type="text"
              value={data.langues}
              onChange={(e) => set('langues', e.target.value)}
              placeholder="Français (natif), Anglais (C1), Espagnol (B2)"
            />
          </div>

          <div className="field-group">
            <label>Certifications & formations complémentaires</label>
            <textarea
              value={data.certifications}
              onChange={(e) => set('certifications', e.target.value)}
              placeholder="AWS Solutions Architect, Google Analytics, PMP, TOEIC 950…"
              rows={3}
            />
          </div>
        </div>
      )}

      {/* ── Tab: Formation ────────────────────────────────────── */}
      {activeTab === 'education' && (
        <div className="tab-content">
          <div className="section-title">Formation</div>

          {data.formations.map((f, idx) => (
            <div key={f.id} className="card-entry">
              <div className="card-entry-header">
                <span className="entry-number">Diplôme {idx + 1}</span>
                {data.formations.length > 1 && (
                  <button
                    type="button"
                    className="btn-remove"
                    onClick={() => removeForm(f.id)}
                    title="Supprimer cette formation"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label>Diplôme / Titre</label>
                  <input
                    type="text"
                    value={f.diplome}
                    onChange={(e) => setForm(f.id, 'diplome', e.target.value)}
                    placeholder="Master Marketing Digital"
                  />
                </div>
                <div className="field-group">
                  <label>Établissement</label>
                  <input
                    type="text"
                    value={f.etablissement}
                    onChange={(e) => setForm(f.id, 'etablissement', e.target.value)}
                    placeholder="Université Paris-Dauphine"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label>Année d'obtention</label>
                  <input
                    type="number"
                    min="1950"
                    max="2030"
                    value={f.annee}
                    onChange={(e) => setForm(f.id, 'annee', e.target.value)}
                    placeholder="2022"
                  />
                </div>
                <div className="field-group">
                  <label>Mention (optionnel)</label>
                  <input
                    type="text"
                    value={f.mention}
                    onChange={(e) => setForm(f.id, 'mention', e.target.value)}
                    placeholder="Mention Bien"
                  />
                </div>
              </div>
            </div>
          ))}

          <button type="button" className="btn-add" onClick={addForm}>
            + Ajouter une formation
          </button>
        </div>
      )}

      {/* ── Submit ────────────────────────────────────────────── */}
      <div className="form-footer">
        {!canGenerate && (
          <div className="freemium-notice">
            <span>🔒</span>
            <span>Vous avez utilisé votre CV gratuit. La version premium arrive bientôt.</span>
          </div>
        )}
        {canGenerate && remainingUses <= 1 && (
          <div className="free-badge">
            {remainingUses} CV gratuit{remainingUses > 1 ? 's' : ''} restant
          </div>
        )}
        <button
          type="submit"
          className="btn-generate"
          disabled={isGenerating || !canGenerate || !isFormValid}
        >
          {isGenerating ? (
            <>
              <span className="spinner" />
              Génération en cours…
            </>
          ) : (
            <>✨ Générer mon CV ATS</>
          )}
        </button>
      </div>
    </form>
  );
};
