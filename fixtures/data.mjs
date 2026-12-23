// The invented content the mock server serves. Never put real courses, names or files here.

export const TOKEN = "mock-token";
export const PRIVATE_TOKEN = "mock-private-token";
export const USER = { id: 1, username: "10000001", firstname: "Ada", lastname: "Finta" };

const MODIFIED = Date.UTC(2026, 8, 14, 8) / 1000;

/** A file inside a module. `path` is the folder inside the module and starts and ends with "/". */
const file = (name, body, path = "/") => ({ name, body, path, modified: MODIFIED });

export const COURSES = [
  {
    id: 101,
    shortname: "MOCK101",
    fullname: "Cartografia lunare",
    sections: [
      {
        id: 1001,
        name: "Introduzione",
        modules: [
          { id: 2001, type: "resource", name: "Programma del corso", files: [file("Programma.pdf", pdf("Programma"))] },
          { id: 2002, type: "resource", name: "Leggimi", files: [file("Leggimi.txt", "Benvenuti sulla Luna.\n")] },
        ],
      },
      {
        id: 1002,
        name: "Esercitazioni",
        modules: [
          {
            id: 2003,
            type: "folder",
            name: "Esercizi",
            files: [
              file("Esercizi 1.pdf", pdf("Esercizi 1")),
              file("Soluzioni 1.pdf", pdf("Soluzioni 1"), "/Soluzioni/"),
              file("Soluzioni 2.pdf", pdf("Soluzioni 2"), "/Soluzioni/"),
            ],
          },
        ],
      },
    ],
  },
  { id: 102, shortname: "MOCK102", fullname: "Teoria dei paracadute", sections: [{ id: 1003, name: "Introduzione", modules: [] }] },
];

/** The smallest one-page PDF that readers open. `text` must be ASCII without parentheses. */
function pdf(text) {
  const stream = `BT /F1 24 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = body.length;
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  const xref = body.length;
  const size = objects.length + 1;
  return `${body}xref\n0 ${size}\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}
