export interface Experience {
  id: string;
  poste: string;
  entreprise: string;
  dateDebut: string;
  dateFin: string;
  enPoste: boolean;
  description: string;
}

export interface Formation {
  id: string;
  diplome: string;
  etablissement: string;
  annee: string;
  mention: string;
}

export interface CVFormData {
  // Informations personnelles
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  localisation: string;
  linkedin: string;

  // Poste visé
  posteVise: string;
  secteurActivite: string;

  // Résumé
  resumeProfessionnel: string;

  // Expériences
  experiences: Experience[];

  // Compétences
  competencesTechniques: string;
  competencesGenerales: string;

  // Formation
  formations: Formation[];

  // Langues & certifications
  langues: string;
  certifications: string;
}
