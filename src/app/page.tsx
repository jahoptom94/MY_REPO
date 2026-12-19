"use client";

import { FormEvent, useEffect, useState } from "react";

interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
}

const MAX_CARACTERES = 1500;

const COPOS_NIEVE = [
  { left: "6%", duration: "11s", delay: "0s", size: "12px" },
  { left: "14%", duration: "14s", delay: "2s", size: "10px" },
  { left: "23%", duration: "12s", delay: "4s", size: "14px" },
  { left: "35%", duration: "16s", delay: "1s", size: "11px" },
  { left: "48%", duration: "13s", delay: "3s", size: "13px" },
  { left: "59%", duration: "15s", delay: "0.5s", size: "10px" },
  { left: "70%", duration: "12.5s", delay: "2.5s", size: "12px" },
  { left: "82%", duration: "14.5s", delay: "1.5s", size: "14px" },
  { left: "92%", duration: "11.5s", delay: "3.5s", size: "11px" },
];

type TabActiva = "postal" | "recientes";

export default function Home() {
  const [sugerencias, setSugerencias] = useState<string[]>([]);
  const [cargandoSugerencias, setCargandoSugerencias] = useState(true);
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [postalActual, setPostalActual] = useState<CartaReciente | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaReciente[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  async function cargarSugerencias() {
    setCargandoSugerencias(true);
    try {
      const res = await fetch("/api/sugerencias", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.sugerencias)) {
          setSugerencias(data.sugerencias);
        }
      }
    } catch {
      // Silencioso si falla la carga de sugerencias
    } finally {
      setCargandoSugerencias(false);
    }
  }

  async function cargarRecientes() {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCartasRecientes(Array.isArray(data.cartas) ? data.cartas : []);
      }
    } catch {
      // Silencioso si falla la carga de recientes
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    cargarSugerencias();
    cargarRecientes();
  }, []);

  async function manejarEnvio(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !ciudad.trim() || !carta.trim()) {
      setError("Por favor completa tu nombre, tu ciudad y tu carta para Santa.");
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          ciudad: ciudad.trim(),
          carta: carta.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Ocurrió un error al enviar tu carta.");
        return;
      }

      const respuestaTexto: string = data.respuesta ?? data.carta?.respuesta ?? "";
      const nuevaCarta: CartaReciente = {
        id: data.carta?.id ?? crypto.randomUUID(),
        nombre: data.carta?.nombre ?? nombre.trim(),
        ciudad: data.carta?.ciudad ?? ciudad.trim(),
        respuesta: respuestaTexto,
        createdAt: data.carta?.fecha ?? new Date().toISOString(),
      };
      setPostalActual(nuevaCarta);
      setCartasRecientes((prev) => [nuevaCarta, ...prev].slice(0, 20));
      setTabActiva("postal");
      setCarta("");
      cargarRecientes();
    } catch {
      setError("No se pudo conectar con el Polo Norte. Intenta nuevamente.");
    } finally {
      setEnviando(false);
    }
  }

  function aplicarSugerencia(texto: string) {
    setCarta(texto.slice(0, MAX_CARACTERES));
    setError(null);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#162930] via-[#223D47] to-[#192f37] text-[#f2f6f8]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {COPOS_NIEVE.map((copo, idx) => (
          <span
            key={idx}
            className="snowflake"
            style={{
              left: copo.left,
              animationDuration: copo.duration,
              animationDelay: copo.delay,
              fontSize: copo.size,
            }}
          >
            ❄
          </span>
        ))}
      </div>
      <div className="relative z-20 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Encabezado */}
        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#759AB0]/45 bg-[#759AB0]/15 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#d7e5eb]">
            <span>Correos del Polo Norte</span>
            <span aria-hidden="true" className="text-[#7E9D9A]">
              •
            </span>
            <span>Edición Navideña</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#f4f8fa] sm:text-4xl lg:text-5xl">
            La Correspondencia de Santa
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#B3C2C8] sm:text-base">
            Escribe tu carta, envíala directo al taller del Polo Norte y recibe
            una postal festiva de Santa Claus.
          </p>
        </header>

        {/* Contenido principal en dos paneles */}
        <main className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Panel Izquierdo: Formulario */}
          <section
            aria-label="Formulario para escribir a Santa"
            className="rounded-2xl border border-[#B3C2C8]/25 bg-[#1b3139]/95 p-5 shadow-2xl shadow-[#0d1a1f]/40 backdrop-blur sm:p-7"
          >
            <h2 className="text-xl font-semibold text-[#f4f8fa] sm:text-2xl">
              Escribe tu carta
            </h2>
            <p className="mt-1 text-sm text-[#B3C2C8]">
              Completa tus datos para que los elfos puedan entregarla.
            </p>

            <form onSubmit={manejarEnvio} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-medium text-[#e5eef2]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía"
                  maxLength={80}
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#759AB0]/35 bg-[#13242a] px-4 py-2.5 text-base text-[#f4f8fa] placeholder:text-[#B3C2C8]/55 focus:border-[#759AB0] focus:outline-none focus:ring-2 focus:ring-[#759AB0]/40 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-medium text-[#e5eef2]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Ciudad de México"
                  maxLength={80}
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#759AB0]/35 bg-[#13242a] px-4 py-2.5 text-base text-[#f4f8fa] placeholder:text-[#B3C2C8]/55 focus:border-[#759AB0] focus:outline-none focus:ring-2 focus:ring-[#759AB0]/40 disabled:opacity-60"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-medium text-[#e5eef2]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-medium ${
                      carta.length >= MAX_CARACTERES
                        ? "text-rose-300"
                        : "text-[#B3C2C8]"
                    }`}
                  >
                    {carta.length}/{MAX_CARACTERES}
                  </span>
                </div>
                <textarea
                  id="carta"
                  rows={5}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Santa, este año..."
                  maxLength={MAX_CARACTERES}
                  disabled={enviando}
                  className="w-full resize-none rounded-xl border border-[#759AB0]/35 bg-[#13242a] px-4 py-3 text-base text-[#f4f8fa] placeholder:text-[#B3C2C8]/55 focus:border-[#759AB0] focus:outline-none focus:ring-2 focus:ring-[#759AB0]/40 disabled:opacity-60"
                />
              </div>

              {/* Chips de sugerencias rápidas dinámicas */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#B3C2C8]">
                    Sugerencias rápidas (dinámicas)
                  </p>
                  <button
                    type="button"
                    disabled={enviando || cargandoSugerencias}
                    onClick={cargarSugerencias}
                    className="text-xs font-medium text-[#759AB0] transition hover:text-[#B3C2C8] disabled:opacity-50"
                  >
                    {cargandoSugerencias ? "Generando..." : "↻ Nuevas sugerencias"}
                  </button>
                </div>
                {cargandoSugerencias && sugerencias.length === 0 ? (
                  <p className="text-xs text-[#B3C2C8]/75">
                    Los elfos están pensando ideas nuevas para tu carta...
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {sugerencias.map((sugerencia, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={enviando}
                        onClick={() => aplicarSugerencia(sugerencia)}
                        title={sugerencia}
                        className="rounded-xl border border-[#7E9D9A]/40 bg-[#7E9D9A]/15 px-3 py-2 text-left text-xs leading-snug text-[#e5eef2] transition hover:border-[#B3C2C8] hover:bg-[#7E9D9A]/25 disabled:opacity-50"
                      >
                        {sugerencia.length > 85
                          ? `${sugerencia.slice(0, 85)}...`
                          : sugerencia}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-300/40 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="w-full rounded-xl bg-gradient-to-r from-[#759AB0] to-[#7E9D9A] px-5 py-3.5 text-base font-semibold text-[#102026] shadow-lg shadow-[#0d1a1f]/35 transition hover:from-[#89adc2] hover:to-[#91b0ad] focus:outline-none focus:ring-2 focus:ring-[#B3C2C8] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {enviando
                  ? "Los elfos están entregando tu carta..."
                  : "Enviar carta al Polo Norte"}
              </button>
            </form>
          </section>

          {/* Panel Derecho: Buzón Postal Navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="flex flex-col rounded-2xl border border-[#7E9D9A]/35 bg-[#1b3139]/95 p-5 shadow-2xl shadow-[#0d1a1f]/40 backdrop-blur sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B3C2C8]/20 pb-4">
              <h2 className="text-xl font-semibold text-[#f4f8fa] sm:text-2xl">
                Buzón Postal
              </h2>
              <div
                role="tablist"
                aria-label="Vistas del buzón"
                className="inline-flex rounded-xl border border-[#B3C2C8]/25 bg-[#13242a] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                    tabActiva === "postal"
                      ? "bg-[#759AB0] text-[#102026] shadow-sm"
                      : "text-[#B3C2C8] hover:text-[#f4f8fa]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                    tabActiva === "recientes"
                      ? "bg-[#759AB0] text-[#102026] shadow-sm"
                      : "text-[#B3C2C8] hover:text-[#f4f8fa]"
                  }`}
                >
                  Cartas recientes ({cartasRecientes.length})
                </button>
              </div>
            </div>

            <div className="mt-5 flex-1">
              {tabActiva === "postal" ? (
                enviando ? (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#759AB0]/45 bg-[#13242a]/80 p-6 text-center">
                    <div className="mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#759AB0] border-t-transparent" />
                    <p className="text-base font-medium text-[#f4f8fa]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-1 text-sm text-[#B3C2C8]">
                      Preparando el sello del Polo Norte.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="rounded-xl border-2 border-[#759AB0]/45 bg-[#f2f6f8] p-5 text-[#223D47] shadow-inner sm:p-6">
                    <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#759AB0]/30 pb-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#223D47]">
                          Correo Aéreo del Polo Norte
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#3a5a66]">
                          Para: {postalActual.nombre} ({postalActual.ciudad})
                        </p>
                      </div>
                      <div className="shrink-0 rounded-lg border-2 border-dashed border-[#759AB0] bg-[#e3ecef] px-2.5 py-1.5 text-center">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#223D47]">
                          Sello
                        </span>
                        <span className="block text-xs font-bold text-[#4a6b68]">
                          POLO NORTE
                        </span>
                      </div>
                    </div>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#223D47] sm:text-base">
                      {postalActual.respuesta}
                    </p>
                  </article>
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#B3C2C8]/30 bg-[#13242a]/70 p-6 text-center">
                    <p className="text-base font-medium text-[#f4f8fa]">
                      Tu postal aparecerá aquí
                    </p>
                    <p className="mt-1.5 max-w-sm text-sm text-[#B3C2C8]">
                      Envía tu carta desde el formulario de la izquierda para
                      recibir la respuesta de Santa Claus.
                    </p>
                  </div>
                )
              ) : cargandoRecientes ? (
                <div className="flex min-h-[280px] items-center justify-center text-sm text-[#B3C2C8]">
                  Cargando cartas recientes...
                </div>
              ) : cartasRecientes.length === 0 ? (
                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#B3C2C8]/30 bg-[#13242a]/70 p-6 text-center">
                  <p className="text-base font-medium text-[#f4f8fa]">
                    Aún no hay cartas recientes
                  </p>
                  <p className="mt-1 text-sm text-[#B3C2C8]">
                    Sé la primera persona en enviar una carta al Polo Norte.
                  </p>
                </div>
              ) : (
                <ul className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                  {cartasRecientes.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-xl border border-[#B3C2C8]/20 bg-[#13242a]/90 p-4 transition hover:border-[#759AB0]/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#f4f8fa]">
                          {item.nombre}
                        </span>
                        <span className="rounded-full border border-[#7E9D9A]/40 bg-[#7E9D9A]/20 px-2.5 py-0.5 text-xs text-[#dce8e7]">
                          {item.ciudad}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm text-[#B3C2C8]">
                        {item.respuesta}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPostalActual(item);
                            setTabActiva("postal");
                          }}
                          className="text-xs font-semibold text-[#759AB0] hover:text-[#B3C2C8]"
                        >
                          Ver postal de Santa →
                        </button>
                        {item.createdAt && (
                          <span className="text-[11px] text-[#B3C2C8]/70">
                            {new Date(item.createdAt).toLocaleDateString("es-ES", {
                              day: "2-digit",
                              month: "short",
                            })}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
