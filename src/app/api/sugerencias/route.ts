import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const MODELO_GEMINI = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT ?? "extreme-ratio-517120-d4";
const LOCATION = process.env.GOOGLE_CLOUD_LOCATION ?? "global";

const ai = new GoogleGenAI({
  vertexai: true,
  project: PROJECT_ID,
  location: LOCATION,
});

const SUGERENCIAS_RESPALDO = [
  "Querido Santa, este año trabajé muchísimo, aprendí cosas nuevas y traté de ayudar a mi familia siempre que pude. Para esta Navidad no pido nada exagerado: solo un buen libro que me atrape por horas, una taza gigante para mi café de las mañanas y mucha paz para compartir una cena deliciosa con las personas que más quiero.",
  "¡Hola Santa! Sé que en el Polo Norte andan corriendo con los últimos preparativos del trineo, así que seré breve pero sincero: este año tuvo sus retos, pero logré salir adelante con buena actitud. Me encantaría recibir un juego de mesa divertido para armar retas en familia, unos calcetines bien abrigadores y un poco de suerte extra para mis proyectos del próximo año.",
  "Estimado Santa, te escribo con mucha ilusión mientras escucho música navideña. Quiero agradecerte por todas las alegrías de este año y pedirte salud, tranquilidad y momentos inolvidables junto a mis seres queridos. Si todavía queda espacio en el trineo, me haría muy feliz encontrar bajo el árbol una cámara instantánea o algún detalle creativo para empezar un nuevo pasatiempo.",
  "Querido Santa Claus, espero que tú, los elfos y Rodolfo estén listos para el gran viaje nocturno. Este año me esforcé por ser más paciente, apoyar a mis amigos y no rendirme cuando las cosas se pusieron difíciles. Para esta Navidad deseo una cobija suave para las tardes frías, algo dulce para acompañar el ponche y mucha energía positiva para arrancar enero con todo.",
  "¡Saludos hasta el Polo Norte, Santa! Este año descubrí lo valioso que es disfrutar las cosas simples: una buena plática, una comida casera y reír hasta tarde. Para estas fiestas te pido salud para toda mi casa, un detalle sorpresa que me saque una gran sonrisa y que nunca nos falte motivo para celebrar juntos.",
  "Querido Santa, aunque a veces el año se sintió como una montaña rusa, cierro diciembre con el corazón agradecido. Me encantaría que en tu paso por mi ciudad nos dejes mucha armonía en casa, un regalo práctico para mi día a día —como unos audífonos cómodos o una agenda bonita— y fuerza para cumplir todas las metas que ya estoy planeando.",
];

function obtenerRespaldoAleatorio(): string[] {
  const copia = [...SUGERENCIAS_RESPALDO];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, 4);
}

export async function GET() {
  try {
    const prompt = `Genera exactamente 4 sugerencias nuevas, creativas y variadas de cartas para Santa Claus en español.
Requisitos:
- Cada sugerencia debe ser un texto largo, cálido y detallado de entre 240 y 420 caracteres (3 a 4 oraciones completas).
- Varía los estilos: una emotiva/familiar, una con humor ligero, una enfocada en metas/pasatiempos y una de agradecimiento y deseos para el próximo año.
- Devuelve ÚNICAMENTE un arreglo JSON válido de 4 strings, sin markdown ni texto adicional.`;

    const result = await ai.models.generateContent({
      model: MODELO_GEMINI,
      contents: prompt,
      config: {
        temperature: 1.0,
        responseMimeType: "application/json",
      },
    });

    const raw = result.text?.trim() ?? "";
    const parsed = JSON.parse(raw);

    if (
      Array.isArray(parsed) &&
      parsed.length >= 4 &&
      parsed.every((item) => typeof item === "string" && item.trim().length > 40)
    ) {
      return NextResponse.json(
        { sugerencias: parsed.slice(0, 4).map((s) => s.trim()) },
        {
          headers: {
            "Cache-Control": "no-store, max-age=0",
          },
        }
      );
    }
  } catch (err) {
    console.error("Error generando sugerencias dinámicas:", err);
  }

  return NextResponse.json(
    { sugerencias: obtenerRespaldoAleatorio() },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
