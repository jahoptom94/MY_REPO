import { Timestamp } from "@google-cloud/firestore";
import { NextResponse } from "next/server";
import { getFirestore } from "../../../../lib/firestore";

export interface CartaRecientePublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
}

export async function GET() {
  try {
    const db = getFirestore();
    const snapshot = await db
      .collection("cartas")
      .orderBy("createdAt", "desc")
      .limit(20)
      .select("nombre", "ciudad", "respuesta", "createdAt")
      .get();

    const cartas: CartaRecientePublica[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      const rawCreatedAt = data.createdAt;
      let createdAt: string | null = null;

      if (rawCreatedAt instanceof Timestamp) {
        createdAt = rawCreatedAt.toDate().toISOString();
      } else if (rawCreatedAt && typeof rawCreatedAt.toDate === "function") {
        createdAt = rawCreatedAt.toDate().toISOString();
      } else if (typeof rawCreatedAt === "string") {
        createdAt = rawCreatedAt;
      }

      return {
        id: doc.id,
        nombre: typeof data.nombre === "string" ? data.nombre : "",
        ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
        respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
        createdAt,
      };
    });

    return NextResponse.json(
      { cartas },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("Error al consultar cartas recientes en Firestore:", err);
    return NextResponse.json(
      { error: "No se pudieron cargar las cartas recientes." },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }
}
