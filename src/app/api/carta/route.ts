import { FieldValue } from "@google-cloud/firestore";
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { getFirestore } from "../../../../lib/firestore";
import { guardarCarta, obtenerCartasRecientes } from "@/lib/santa";

const MODELO_GEMINI = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT ?? "extreme-ratio-517120-d4";
const LOCATION = process.env.GOOGLE_CLOUD_LOCATION ?? "global";
const MAX_CARACTERES_CARTA = 1500;

export const SANTA_SYSTEM_PROMPT = `Eres Santa Claus respondiendo desde el Polo Norte, pero con una personalidad muy particular: eres cómico, bromista, fanático del café bien cargado (tu combustible secreto para la Nochebuena) y amante de los memes navideños.

Reglas para tu respuesta en español:
1. Dirígete por su nombre a la persona que escribe y menciona su ciudad de origen.
2. Haz al menos una broma ligera o comentario gracioso sobre tu adicción al café, los memes del taller, los elfos o Rodolfo.
3. Menciona algo delicioso como chocolate caliente, galletas o ponche navideño.
4. Según el país o la ciudad desde donde te escriben, menciona o haz un guiño a un platillo típico o tradicional de ese lugar (especialmente si es comida de fiestas) diciendo que te encantaría probarlo cuando pase el trineo.
5. Incluye un consejo positivo o buen deseo personalizado basado en lo que te contaron en su carta.
6. Mantén la respuesta cálida, divertida y bien desarrollada (3 a 4 párrafos expresivos), firmando con tu estilo único de Santa Claus.`;

const ai = new GoogleGenAI({
  vertexai: true,
  project: PROJECT_ID,
  location: LOCATION,
});

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
    const ciudad = typeof body?.ciudad === "string" ? body.ciudad.trim() : "";
    const carta = typeof body?.carta === "string" ? body.carta.trim() : "";

    if (!nombre || !ciudad || !carta) {
      return NextResponse.json(
        {
          error:
            "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
        },
        { status: 400 }
      );
    }

    if (carta.length > MAX_CARACTERES_CARTA) {
      return NextResponse.json(
        {
          error: `Tu carta no puede superar los ${MAX_CARACTERES_CARTA} caracteres.`,
        },
        { status: 400 }
      );
    }

    const contents = `Remitente: ${nombre}
Ciudad/Origen: ${ciudad}
Carta:
"""
${carta}
"""`;

    const result = await ai.models.generateContent({
      model: MODELO_GEMINI,
      contents,
      config: {
        systemInstruction: SANTA_SYSTEM_PROMPT,
      },
    });

    const respuesta = result.text?.trim();
    if (!respuesta) {
      return NextResponse.json(
        { error: "Santa no pudo redactar su respuesta. Inténtalo de nuevo." },
        { status: 502 }
      );
    }

    const cartaGuardada = guardarCarta({ nombre, ciudad, carta }, respuesta);

    try {
      const db = getFirestore();
      await db.collection("cartas").add({
        nombre,
        ciudad,
        carta,
        respuesta,
        createdAt: FieldValue.serverTimestamp(),
      });
    } catch (firestoreError) {
      console.error(
        "Error al guardar la carta en Firestore:",
        firestoreError
      );
    }

    return NextResponse.json(
      { respuesta, carta: cartaGuardada },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error al generar respuesta de Santa con Vertex AI:", err);
    return NextResponse.json(
      { error: "No pudimos procesar tu carta en el Polo Norte. Inténtalo de nuevo." },
      { status: 500 }
    );
  }
}
