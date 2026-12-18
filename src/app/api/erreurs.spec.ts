import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { erreursParChamp, extraireErreursApi, messageErreurApi } from './erreurs';

describe('erreurs API Babel', () => {
  it('extrait le format standard { erreurs: [{ code, champ, message }] }', () => {
    const httpErr = new HttpErrorResponse({
      status: 422,
      error: {
        erreurs: [
          { code: 'ERR_INVALID_PARAMETER', champ: 'email', message: 'Email invalide.' },
          { code: 'ERR_INVALID_PARAMETER', champ: 'pseudo', message: 'Pseudo trop court.' },
        ],
      },
    });

    expect(extraireErreursApi(httpErr)).toHaveLength(2);
    expect(erreursParChamp(httpErr)).toEqual({
      email: 'Email invalide.',
      pseudo: 'Pseudo trop court.',
    });
    expect(messageErreurApi(httpErr)).toBe('Email invalide. Pseudo trop court.');
  });

  it('gère une panne réseau (statut 0)', () => {
    const httpErr = new HttpErrorResponse({ status: 0 });
    expect(messageErreurApi(httpErr)).toContain('Impossible de joindre le serveur Babel');
  });
});
