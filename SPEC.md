# SPEC — La Correspondencia de Santa

## Objetivo
Aplicación web navideña donde las personas pueden escribir una carta a Santa Claus desde un formulario, enviarla al "Polo Norte" y recibir de vuelta una postal personalizada con respuesta festiva, además de consultar las cartas enviadas recientemente. Está diseñada y empaquetada para ejecutarse en producción sobre **Google Cloud Run**.

---

## Stack técnico
- **Framework:** Next.js 16 (App Router)
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS
- **Runtime / Contenedor:** Node.js 20 Alpine (`output: "standalone"` en Next.js)
- **Despliegue objetivo:** Google Cloud Run (puerto `8080`, host `0.0.0.0`)

---

## Funcionalidades

### 1. Formulario de carta
- Ubicado en el panel izquierdo de la interfaz principal (`src/app/page.tsx`).
- Campos: **Tu nombre**, **Tu ciudad** y **Tu carta para Santa** (máximo 500 caracteres, con contador en vivo).
- **Chips de sugerencias rápidas:** permiten rellenar la carta con mensajes navideños predefinidos.
- Validación en cliente y servidor: ningún campo puede enviarse vacío y la carta no puede superar los 500 caracteres.
- Estado de carga al enviar: *"Los elfos están entregando tu carta..."*.

### 2. Postal de Santa
- Ubicada en la pestaña **"Postal de Santa"** del buzón postal (panel derecho).
- Muestra la respuesta generada por `generarRespuesta({ nombre, ciudad, carta })` en formato de postal navideña con sello del Polo Norte, nombre y ciudad del destinatario.

### 3. Cartas recientes
- Ubicada en la pestaña **"Cartas recientes"** del buzón postal.
- Consulta `GET /api/carta` al cargar la página y se actualiza automáticamente al enviar una nueva carta.
- Permite abrir cualquier carta reciente para ver su postal correspondiente.

---

## Estructura de archivos
```text
.
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Endpoints GET y POST para cartas
│   │   ├── globals.css         # Estilos globales y Tailwind CSS
│   │   ├── layout.tsx          # Layout raíz de la aplicación
│   │   └── page.tsx            # Interfaz principal en dos paneles
│   └── lib/
│       └── santa.ts            # Generador de respuestas y almacenamiento en memoria
├── Dockerfile                  # Build multi-etapa para Cloud Run (puerto 8080)
├── .dockerignore               # Exclusiones para Docker
├── .gcloudignore               # Exclusiones para gcloud deploy
├── .gitignore                  # Exclusiones para Git
├── next.config.ts              # Configuración de Next.js (output: 'standalone')
├── package.json
└── SPEC.md
```

---

## Cómo correr en local
1. Instalar dependencias (si aún no están instaladas):
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

Para probar el build de producción en local:
```bash
npm run build
npm run start
```

---

## Cómo desplegar en Cloud Run
Con `gcloud` autenticado y el proyecto configurado:
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```
Cloud Run construirá la imagen usando el `Dockerfile` (multi-etapa con `output: "standalone"`) y expondrá el servicio en el puerto `8080`.

---

## Decisiones tomadas
- **Respuestas prediseñadas por ahora:** `generarRespuesta` en `src/lib/santa.ts` elige entre varias plantillas cálidas en español (que incluyen nombre, ciudad y menciones a los elfos, Rodolfo y el trineo) sin depender de una API de IA externa en esta primera versión. Es una función `async` para facilitar su reemplazo futuro.
- **Cartas guardadas en memoria:** Las cartas se almacenan en un arreglo en memoria del servidor (máximo 50 recientes), evitando configurar una base de datos en la etapa inicial. Esto implica que el historial se reinicia si el contenedor de Cloud Run se detiene o escala a cero.
- **Salida `standalone`:** Configurada en `next.config.ts` para reducir drásticamente el tamaño de la imagen Docker en producción.

---

## Pendientes
- [ ] **Conectar un modelo de IA** (por ejemplo, Gemini API) dentro de `generarRespuesta` en `src/lib/santa.ts` para generar respuestas únicas y personalizadas según el contenido de cada carta.
- [ ] **Guardar las cartas de forma permanente** usando una base de datos (como Firestore, Cloud SQL o PostgreSQL) para que el historial sobreviva reinicios y escalado en Cloud Run.
