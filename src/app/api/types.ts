import type { components } from './schema';

// Alias directs vers les types générés automatiquement par `openapi-typescript` depuis `openapi.yaml`
type Schemas = components['schemas'];

export type Mode = Schemas['Mode'];
export type Infos = Schemas['Infos'];
export type BibliothequeReseau = Schemas['BibliothequeReseau'];
export type ListeBibliotheques = Schemas['ListeBibliotheques'];
export type Utilisateur = Schemas['Utilisateur'];
export type DemandeInscription = Schemas['DemandeInscription'];
export type DemandeConnexion = Schemas['DemandeConnexion'];
export type Session = Schemas['Session'];
export type ModificationProfil = Schemas['ModificationProfil'];
export type DemandeSuppressionCompte = Schemas['DemandeSuppressionCompte'];
export type PageLue = Schemas['PageLue'];
export type DemandeVote = Schemas['DemandeVote'];
export type EtatVote = Schemas['EtatVote'];
export type Vote = Schemas['Vote'];
export type ListeVotes = Schemas['ListeVotes'];
export type DemandeRecherche = Schemas['DemandeRecherche'];
export type ResultatRecherche = Schemas['ResultatRecherche'];
export type DemandeRechercheReseau = Schemas['DemandeRechercheReseau'];
export type RechercheReseauLancee = Schemas['RechercheReseauLancee'];
export type ResultatPair = Schemas['ResultatPair'];
export type EtatRechercheReseau = Schemas['EtatRechercheReseau'];
export type EvenementResultat = Schemas['EvenementResultat'];
export type EvenementTerminee = Schemas['EvenementTerminee'];
export type DemandeLienCourt = Schemas['DemandeLienCourt'];
export type LienCourt = Schemas['LienCourt'];
export type LienCourtOuvert = Schemas['LienCourtOuvert'];
export type ListeLiensCourts = Schemas['ListeLiensCourts'];
export type MarquePage = Schemas['MarquePage'];
export type DemandeMarquePage = Schemas['DemandeMarquePage'];
export type ModificationMarquePage = Schemas['ModificationMarquePage'];
export type ListeMarquePages = Schemas['ListeMarquePages'];
export type ResumeCollection = Schemas['ResumeCollection'];
export type Collection = Schemas['Collection'];
export type ListeCollections = Schemas['ListeCollections'];
export type PagePopulaire = Schemas['PagePopulaire'];
export type ListePagesPopulaires = Schemas['ListePagesPopulaires'];
export type ResumeMaCollection = Schemas['ResumeMaCollection'];
export type MaCollection = Schemas['MaCollection'];
export type DemandeCollection = Schemas['DemandeCollection'];
export type ModificationCollection = Schemas['ModificationCollection'];
export type DemandeAjoutPage = Schemas['DemandeAjoutPage'];
export type DemandeOrdrePages = Schemas['DemandeOrdrePages'];
export type ListeMesCollections = Schemas['ListeMesCollections'];
export type Annotation = Schemas['Annotation'];
export type DemandeAnnotation = Schemas['DemandeAnnotation'];
export type ModificationAnnotation = Schemas['ModificationAnnotation'];
export type ListeAnnotations = Schemas['ListeAnnotations'];
export type CibleSignalement = Schemas['CibleSignalement'];
export type DemandeSignalement = Schemas['DemandeSignalement'];
export type Signalement = Schemas['Signalement'];
export type ListeSignalements = Schemas['ListeSignalements'];
export type RechercheEnregistree = Schemas['RechercheEnregistree'];
export type ListeRecherches = Schemas['ListeRecherches'];
export type ExportCompte = Schemas['ExportCompte'];
export type ResultatImport = Schemas['ResultatImport'];
export type EtatImport = Schemas['EtatImport'];
export type ErreurApi = Schemas['Erreur'];
export type ReponseErreur = Schemas['ReponseErreur'];

export interface ResultatHasard {
  bibliotheque: string;
  adresse: string;
}

export interface EvenementTestWs {
  message: string;
  user: { id: number | string; pseudo: string };
  recuLe: string;
}
