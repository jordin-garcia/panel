import type { Issue } from './estaciones';

export const LIMITE_FICHAS = 15;

export function cortarFichas(issues: Issue[]): { visibles: Issue[]; resto: number } {
  return {
    visibles: issues.slice(0, LIMITE_FICHAS),
    resto: Math.max(0, issues.length - LIMITE_FICHAS),
  };
}

export function enlaceDeIssue(repo: string, numero: number): string {
  return `https://github.com/${repo}/issues/${numero}`;
}

export function nombreDeFicha(issue: Issue): string {
  return `${issue.tipo === 'especificacion' ? 'Especificación' : 'Tarea'} #${issue.numero}`;
}
