import type { MascotId } from "./rewards-shared";

export type ProfessorPersona = {
  mascot: MascotId;
  /** "Professora Pinky" or "Professor Sparky" */
  name: string;
  /** "Profª Pinky" or "Prof. Sparky" */
  shortName: string;
  /** "Professora particular" or "Professor particular" */
  roleLabel: string;
  /** "a" or "o" */
  article: "a" | "o";
  /** "da" or "do" */
  ofArticle: "da" | "do";
  /** "à" or "ao" */
  toArticle: "à" | "ao";
  /** "sua" or "seu" */
  possessive: "sua" | "seu";
  /** "ela" or "ele" */
  pronoun: "ela" | "ele";
  /** Personalized greeting for the chat intro */
  greeting: (userName: string) => string;
};

export function getProfessorPersona(mascot: MascotId): ProfessorPersona {
  if (mascot === "pinky") {
    return {
      mascot: "pinky",
      name: "Professora Pinky",
      shortName: "Profª Pinky",
      roleLabel: "Professora particular",
      article: "a",
      ofArticle: "da",
      toArticle: "à",
      possessive: "sua",
      pronoun: "ela",
      greeting: (userName: string) =>
        `Oi, ${userName}! Sou a Professora Pinky, sua professora particular de inglês. Pode perguntar qualquer dúvida por texto ou microfone — se quiser, eu explico e já abro o treino, a lição ou o simulado certo para você!`,
    };
  }

  return {
    mascot: "sparky",
    name: "Professor Sparky",
    shortName: "Prof. Sparky",
    roleLabel: "Professor particular",
    article: "o",
    ofArticle: "do",
    toArticle: "ao",
    possessive: "seu",
    pronoun: "ele",
    greeting: (userName: string) =>
      `Oi, ${userName}! Sou o Professor Sparky, seu professor particular de inglês. Pode perguntar qualquer dúvida por texto ou microfone — se quiser, eu explico e já abro o treino, a lição ou o simulado certo para você!`,
  };
}
