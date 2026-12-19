export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaGuardada extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

type PlantillaSanta = (input: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} desde ${ciudad}:

Muchas gracias por escribirme esta hermosa carta. Aquí en el Polo Norte la leímos junto a la chimenea mientras los elfos terminaban de envolver los últimos paquetes.

Rodolfo ya está practicando sus vuelos nocturnos con su nariz brillante para guiarnos sin problemas hasta ${ciudad}, y el trineo está casi listo para despegar. ¡Sigue manteniendo ese espíritu tan alegre!

Con todo mi cariño navideño,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `¡Feliz Navidad, ${nombre}!

Qué alegría recibir tu carta desde ${ciudad}. Los elfos del taller dieron un salto de emoción cuando el correo polar la entregó esta mañana; incluso detuvieron las máquinas de juguetes un momento para escucharla.

Ya anoté tu mensaje en mi gran libro dorado. En cuanto carguemos el trineo y Rodolfo tome la delantera, emprenderemos camino hacia ${ciudad}. ¡Gracias por tu carta y por creer en la magia de estas fiestas!

Un abrazo cálido desde el Polo Norte,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre} en ${ciudad}:

¡Jo, jo, jo! Acabo de recibir tu carta y me sacaste una gran sonrisa. Agradezco mucho que te hayas tomado el tiempo de escribirme con tanto cariño.

Los elfos están puliendo los patines del trineo y preparando galletas de jengibre para el viaje, mientras Rodolfo revisa la ruta hacia ${ciudad} en nuestro mapa estelar. ¡Nos vemos muy pronto bajo el árbol!

Con los mejores deseos,
Santa Claus`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}! Un saludo enorme hasta ${ciudad}:

Gracias por enviarme tu carta al Polo Norte. La guardé con mucho esmero en mi escritorio, justo al lado de la taza de chocolate caliente que me prepararon los elfos.

Todo el equipo —desde los elfos carpinteros hasta Rodolfo y los demás renos— está trabajando con entusiasmo para que el trineo llegue puntual a ${ciudad}. ¡Que esta Navidad llene tu hogar de paz y alegría!

Con afecto festivo,
Santa Claus`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus.
 * Diseñada como función asíncrona para poder reemplazarse fácilmente
 * por una llamada a un modelo de IA en el futuro.
 */
export async function generarRespuesta(input: CartaInput): Promise<string> {
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  return PLANTILLAS_SANTA[indice](input);
}

const MAX_CARTAS = 50;

const globalForSanta = globalThis as unknown as {
  __cartasSanta?: CartaGuardada[];
};

const cartasMemoria: CartaGuardada[] = globalForSanta.__cartasSanta ?? [];
if (!globalForSanta.__cartasSanta) {
  globalForSanta.__cartasSanta = cartasMemoria;
}

export function guardarCarta(
  input: CartaInput,
  respuesta: string
): CartaGuardada {
  const nuevaCarta: CartaGuardada = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    fecha: new Date().toISOString(),
  };

  cartasMemoria.unshift(nuevaCarta);
  if (cartasMemoria.length > MAX_CARTAS) {
    cartasMemoria.length = MAX_CARTAS;
  }

  return nuevaCarta;
}

export function obtenerCartasRecientes(): CartaGuardada[] {
  return [...cartasMemoria];
}
