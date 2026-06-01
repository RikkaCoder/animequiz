export interface Generazione {
  numero: number;
  label: string;
  min: number;
  max: number;
}

export const GENERAZIONI: Generazione[] = [
  { numero: 1, label: 'Gen I',    min: 1,   max: 151  },
  { numero: 2, label: 'Gen II',   min: 152,  max: 251  },
  { numero: 3, label: 'Gen III',  min: 252,  max: 386  },
  { numero: 4, label: 'Gen IV',   min: 387,  max: 493  },
  { numero: 5, label: 'Gen V',    min: 494,  max: 649  },
  { numero: 6, label: 'Gen VI',   min: 650,  max: 721  },
  { numero: 7, label: 'Gen VII',  min: 722,  max: 809  },
  { numero: 8, label: 'Gen VIII', min: 810,  max: 905  },
  { numero: 9, label: 'Gen IX',   min: 906,  max: 1025 },
];

export function getNumeroGenerazione(numeroOrdine: number): number | null {
  const gen = GENERAZIONI.find((g) => numeroOrdine >= g.min && numeroOrdine <= g.max);
  return gen?.numero ?? null;
}
