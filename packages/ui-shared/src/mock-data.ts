// Invented courses for the mock core. Never put real courses, names or files here.

export interface MockNode {
  name: string;
  /** Present on courses and folders. */
  children?: MockNode[];
  /** `null` when WeBeep does not say. */
  size?: number | null;
  /** Already on the device. */
  local?: boolean;
  kept?: boolean;
  /** Its download always fails, and has already failed once. */
  broken?: boolean;
}

const KB = 1024;
const MB = 1024 * KB;

export const MOCK_COURSES: MockNode[] = [
  {
    name: "Cartografia lunare",
    kept: true,
    children: [
      { name: "Programma.pdf", size: 180 * KB, local: true },
      {
        name: "Lezioni",
        children: [
          { name: "01 Crateri.pdf", size: 4 * MB, local: true },
          { name: "02 Mari.pdf", size: 6 * MB },
          { name: "03 Faccia nascosta.pdf", size: 12 * MB },
        ],
      },
    ],
  },
  {
    name: "Teoria dei paracadute",
    children: [
      { name: "Appunti sull'atterraggio.pdf", size: 900 * KB, local: true },
      { name: "Lancio di prova.mp4", size: 500 * MB },
      { name: "Pagina collegata.html", size: null },
      { name: "File rimosso.zip", size: 3 * MB, broken: true },
      {
        name: "Esercitazioni",
        kept: true,
        children: [
          { name: "Esercizi 1.pdf", size: 300 * KB, local: true },
          { name: "Soluzioni", children: [{ name: "Soluzioni 1.pdf", size: 350 * KB, local: true }] },
        ],
      },
      { name: "Cartella vuota", children: [] },
    ],
  },
  {
    name: "Archivistica estrema",
    children: [
      {
        name: "Duemila documenti",
        children: Array.from({ length: 2000 }, (_, index) => ({
          name: `Documento ${String(index + 1).padStart(4, "0")}.pdf`,
          size: (50 + ((index * 37) % 900)) * KB,
        })),
      },
    ],
  },
  { name: "Corso senza materiali", children: [] },
];
