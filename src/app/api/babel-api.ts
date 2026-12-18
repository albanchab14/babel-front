import { HttpClient, HttpParams } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type {
  Annotation,
  Collection,
  DemandeAjoutPage,
  DemandeAnnotation,
  DemandeCollection,
  DemandeConnexion,
  DemandeInscription,
  DemandeLienCourt,
  DemandeMarquePage,
  DemandeOrdrePages,
  DemandeRecherche,
  DemandeRechercheReseau,
  DemandeSignalement,
  DemandeSuppressionCompte,
  DemandeVote,
  EtatImport,
  EtatRechercheReseau,
  EtatVote,
  ExportCompte,
  Infos,
  LienCourt,
  LienCourtOuvert,
  ListeAnnotations,
  ListeBibliotheques,
  ListeCollections,
  ListeLiensCourts,
  ListeMarquePages,
  ListeMesCollections,
  ListePagesPopulaires,
  ListeRecherches,
  ListeSignalements,
  ListeVotes,
  MaCollection,
  MarquePage,
  ModificationAnnotation,
  ModificationCollection,
  ModificationMarquePage,
  ModificationProfil,
  PageLue,
  RechercheReseauLancee,
  ResultatHasard,
  ResultatImport,
  ResultatRecherche,
  Session,
  Signalement,
  Utilisateur,
} from './types';

// Client HTTP centralisant les 47 routes de la Porte Application (/api/v1/app) + /api/v1/ws-test
@Service()
export class BabelApi {
  private readonly http = inject(HttpClient);
  private readonly base = environment.appApiUrl;
  private readonly v1 = environment.apiUrl;

  // --- Bibliothèque & Réseau (5 routes) ---

  infos(): Observable<Infos> {
    return this.http.get<Infos>(`${this.base}/infos`);
  }

  bibliotheques(): Observable<ListeBibliotheques> {
    return this.http.get<ListeBibliotheques>(`${this.base}/bibliotheques`);
  }

  collectionsBibliotheque(identifiant: string, lot = 1, taille = 20): Observable<ListeCollections> {
    const params = new HttpParams().set('lot', lot).set('taille', taille);
    return this.http.get<ListeCollections>(
      `${this.base}/bibliotheques/${encodeURIComponent(identifiant)}/collections`,
      { params },
    );
  }

  collectionBibliotheque(identifiant: string, id: string): Observable<Collection> {
    return this.http.get<Collection>(
      `${this.base}/bibliotheques/${encodeURIComponent(identifiant)}/collections/${encodeURIComponent(id)}`,
    );
  }

  pagesPopulaires(identifiant: string, taille = 20): Observable<ListePagesPopulaires> {
    const params = new HttpParams().set('taille', taille);
    return this.http.get<ListePagesPopulaires>(
      `${this.base}/bibliotheques/${encodeURIComponent(identifiant)}/pages-populaires`,
      { params },
    );
  }

  // --- Authentification & Profil (6 routes) ---

  inscription(corps: DemandeInscription): Observable<Session> {
    return this.http.post<Session>(`${this.base}/auth/inscription`, corps);
  }

  connexion(corps: DemandeConnexion): Observable<Session> {
    return this.http.post<Session>(`${this.base}/auth/connexion`, corps);
  }

  deconnexion(): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/deconnexion`, {});
  }

  moi(): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.base}/moi`);
  }

  modifierMoi(corps: ModificationProfil): Observable<Utilisateur> {
    return this.http.patch<Utilisateur>(`${this.base}/moi`, corps);
  }

  supprimerMoi(corps: DemandeSuppressionCompte): Observable<void> {
    return this.http.delete<void>(`${this.base}/moi`, { body: corps });
  }

  // --- Lecture, Hasard & Votes (4 routes) ---

  hasard(): Observable<ResultatHasard> {
    return this.http.get<ResultatHasard>(`${this.base}/hasard`);
  }

  lirePage(adresse: string, bibliotheque?: string | null): Observable<PageLue> {
    let params = new HttpParams();
    if (bibliotheque) {
      params = params.set('bibliotheque', bibliotheque);
    }
    return this.http.get<PageLue>(`${this.base}/pages/${encodeURIComponent(adresse)}`, { params });
  }

  voter(adresse: string, corps: DemandeVote, bibliotheque?: string | null): Observable<EtatVote> {
    let params = new HttpParams();
    if (bibliotheque) {
      params = params.set('bibliotheque', bibliotheque);
    }
    return this.http.put<EtatVote>(
      `${this.base}/pages/${encodeURIComponent(adresse)}/vote`,
      corps,
      {
        params,
      },
    );
  }

  retirerVote(adresse: string, bibliotheque?: string | null): Observable<EtatVote> {
    let params = new HttpParams();
    if (bibliotheque) {
      params = params.set('bibliotheque', bibliotheque);
    }
    return this.http.delete<EtatVote>(`${this.base}/pages/${encodeURIComponent(adresse)}/vote`, {
      params,
    });
  }

  mesVotes(lot = 1, taille = 20): Observable<ListeVotes> {
    const params = new HttpParams().set('lot', lot).set('taille', taille);
    return this.http.get<ListeVotes>(`${this.base}/moi/votes`, { params });
  }

  // --- Recherches locale & réseau (3 routes) ---

  rechercherLocale(corps: DemandeRecherche): Observable<ResultatRecherche> {
    return this.http.post<ResultatRecherche>(`${this.base}/recherches`, corps);
  }

  lancerRechercheReseau(corps: DemandeRechercheReseau): Observable<RechercheReseauLancee> {
    return this.http.post<RechercheReseauLancee>(`${this.base}/recherches-reseau`, corps);
  }

  etatRechercheReseau(identifiant: string): Observable<EtatRechercheReseau> {
    return this.http.get<EtatRechercheReseau>(
      `${this.base}/recherches-reseau/${encodeURIComponent(identifiant)}`,
    );
  }

  // --- Liens courts (4 routes) ---

  creerLienCourt(corps: DemandeLienCourt): Observable<LienCourt> {
    return this.http.post<LienCourt>(`${this.base}/liens-courts`, corps);
  }

  ouvrirLienCourt(slug: string): Observable<LienCourtOuvert> {
    return this.http.get<LienCourtOuvert>(`${this.base}/liens-courts/${encodeURIComponent(slug)}`);
  }

  mesLiensCourts(lot = 1, taille = 20): Observable<ListeLiensCourts> {
    const params = new HttpParams().set('lot', lot).set('taille', taille);
    return this.http.get<ListeLiensCourts>(`${this.base}/moi/liens-courts`, { params });
  }

  supprimerLienCourt(slug: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/moi/liens-courts/${encodeURIComponent(slug)}`);
  }

  // --- Marque-pages (4 routes) ---

  mesMarquePages(
    lot = 1,
    taille = 20,
    filtres?: { bibliotheque?: string; livre?: string },
  ): Observable<ListeMarquePages> {
    let params = new HttpParams().set('lot', lot).set('taille', taille);
    if (filtres?.bibliotheque) {
      params = params.set('bibliotheque', filtres.bibliotheque);
    }
    if (filtres?.livre) {
      params = params.set('livre', filtres.livre);
    }
    return this.http.get<ListeMarquePages>(`${this.base}/moi/marque-pages`, { params });
  }

  ajouterMarquePage(corps: DemandeMarquePage): Observable<MarquePage> {
    return this.http.post<MarquePage>(`${this.base}/moi/marque-pages`, corps);
  }

  modifierMarquePage(id: string, corps: ModificationMarquePage): Observable<MarquePage> {
    return this.http.patch<MarquePage>(
      `${this.base}/moi/marque-pages/${encodeURIComponent(id)}`,
      corps,
    );
  }

  supprimerMarquePage(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/moi/marque-pages/${encodeURIComponent(id)}`);
  }

  // --- Collections du membre (8 routes) ---

  mesCollections(lot = 1, taille = 20): Observable<ListeMesCollections> {
    const params = new HttpParams().set('lot', lot).set('taille', taille);
    return this.http.get<ListeMesCollections>(`${this.base}/moi/collections`, { params });
  }

  creerCollection(corps: DemandeCollection): Observable<MaCollection> {
    return this.http.post<MaCollection>(`${this.base}/moi/collections`, corps);
  }

  maCollection(id: string): Observable<MaCollection> {
    return this.http.get<MaCollection>(`${this.base}/moi/collections/${encodeURIComponent(id)}`);
  }

  modifierCollection(id: string, corps: ModificationCollection): Observable<MaCollection> {
    return this.http.patch<MaCollection>(
      `${this.base}/moi/collections/${encodeURIComponent(id)}`,
      corps,
    );
  }

  supprimerCollection(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/moi/collections/${encodeURIComponent(id)}`);
  }

  ajouterPageCollection(id: string, corps: DemandeAjoutPage): Observable<MaCollection> {
    return this.http.post<MaCollection>(
      `${this.base}/moi/collections/${encodeURIComponent(id)}/pages`,
      corps,
    );
  }

  reordonnerPagesCollection(id: string, corps: DemandeOrdrePages): Observable<MaCollection> {
    return this.http.put<MaCollection>(
      `${this.base}/moi/collections/${encodeURIComponent(id)}/pages`,
      corps,
    );
  }

  retirerPageCollection(id: string, position: number): Observable<MaCollection> {
    return this.http.delete<MaCollection>(
      `${this.base}/moi/collections/${encodeURIComponent(id)}/pages/${position}`,
    );
  }

  // --- Annotations (4 routes) ---

  mesAnnotations(lot = 1, taille = 20): Observable<ListeAnnotations> {
    const params = new HttpParams().set('lot', lot).set('taille', taille);
    return this.http.get<ListeAnnotations>(`${this.base}/moi/annotations`, { params });
  }

  creerAnnotation(corps: DemandeAnnotation): Observable<Annotation> {
    return this.http.post<Annotation>(`${this.base}/moi/annotations`, corps);
  }

  modifierAnnotation(id: string, corps: ModificationAnnotation): Observable<Annotation> {
    return this.http.patch<Annotation>(
      `${this.base}/moi/annotations/${encodeURIComponent(id)}`,
      corps,
    );
  }

  supprimerAnnotation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/moi/annotations/${encodeURIComponent(id)}`);
  }

  // --- Signalements & Historique de recherches (5 routes) ---

  signaler(corps: DemandeSignalement): Observable<Signalement> {
    return this.http.post<Signalement>(`${this.base}/signalements`, corps);
  }

  mesSignalements(lot = 1, taille = 20): Observable<ListeSignalements> {
    const params = new HttpParams().set('lot', lot).set('taille', taille);
    return this.http.get<ListeSignalements>(`${this.base}/moi/signalements`, { params });
  }

  mesRecherches(lot = 1, taille = 20): Observable<ListeRecherches> {
    const params = new HttpParams().set('lot', lot).set('taille', taille);
    return this.http.get<ListeRecherches>(`${this.base}/moi/recherches`, { params });
  }

  viderRecherches(): Observable<void> {
    return this.http.delete<void>(`${this.base}/moi/recherches`);
  }

  supprimerRecherche(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/moi/recherches/${encodeURIComponent(id)}`);
  }

  // --- Export & Import (3 routes) ---

  exporterCompte(): Observable<ExportCompte> {
    return this.http.get<ExportCompte>(`${this.base}/moi/export`);
  }

  importerCompte(corps: ExportCompte): Observable<ResultatImport> {
    return this.http.post<ResultatImport>(`${this.base}/moi/import`, corps);
  }

  etatImport(): Observable<EtatImport> {
    return this.http.get<EtatImport>(`${this.base}/moi/import`);
  }

  // --- Route de test WebSocket (Module 2 / Module 3) ---

  declencherTestWs(): Observable<void> {
    return this.http.post<void>(`${this.v1}/ws-test`, {});
  }
}
