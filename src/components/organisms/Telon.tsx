// ORGANISMO Telon.tsx: el telón rosado del teatro que tapa la entrada antes de iniciar sesión.
// Al tocarlo: suena un "tilín" mágico, caen estrellitas (canvas-confetti) y las cortinas
// se abren hacia los costados y salen de la pantalla, dejando ver la página de inicio.
// Se abre UNA vez por visita (sessionStorage), así al ir de login a registro no se vuelve a cerrar.
import { useEffect, useState } from "react";
import { lluviaDeEstrellas, sonidoMagia } from "../../utils/magia";

const CLAVE = "ssm_telon_abierto";

const yaAbierto = (): boolean => {
  try {
    return sessionStorage.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
};

// posiciones de las chispitas alrededor de la invitación (en % del botón)
const CHISPAS = [
  { left: "-8%", top: "10%", delay: "0s" },
  { left: "104%", top: "18%", delay: "0.4s" },
  { left: "12%", top: "-14%", delay: "0.8s" },
  { left: "86%", top: "-10%", delay: "1.2s" },
  { left: "-4%", top: "88%", delay: "0.6s" },
  { left: "100%", top: "84%", delay: "1s" },
];

const Telon = () => {
  const [abierto, setAbierto] = useState(yaAbierto);
  // cuando termina la animación, el telón se quita del todo (así no tapa el menú ni la página)
  const [oculto, setOculto] = useState(yaAbierto);
  useEffect(() => {
    if (!abierto || oculto) return;
    const t = setTimeout(() => setOculto(true), 2100);
    return () => clearTimeout(t);
  }, [abierto, oculto]);

  const abrir = () => {
    if (abierto) return;
    sonidoMagia();
    lluviaDeEstrellas();
    setAbierto(true);
    try {
      sessionStorage.setItem(CLAVE, "1");
    } catch {
      /* sin almacenamiento igual se abre */
    }
  };

  if (oculto) return null;

  return (
    <div
      className={`telon ${abierto ? "telon-abierto" : ""}`}
      data-testid="telon"
    >
      <div className="telon-cenefa" />
      <div className="telon-encaje" />
      <div
        className="telon-cortina telon-izq"
        onClick={abrir}
        aria-hidden="true"
      />
      <div
        className="telon-cortina telon-der"
        onClick={abrir}
        aria-hidden="true"
      />

      <div className="telon-centro">
        <button
          type="button"
          onClick={abrir}
          className="telon-invitacion flotar relative grid cursor-pointer place-items-center rounded-[2.5rem] border-4 border-white bg-white/85 px-8 py-6 text-center shadow-2xl shadow-rosa-500/40 backdrop-blur-sm"
          aria-label="Abrir el telón"
          tabIndex={abierto ? -1 : 0}
        >
          {CHISPAS.map((c) => (
            <span
              key={c.left + c.top}
              className="chispa"
              style={{ left: c.left, top: c.top, animationDelay: c.delay }}
            />
          ))}
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-rosa-400">
            Bienvenida/o a
          </span>
          <span className="marco-nombre my-3 block bg-rosa-300 text-2xl font-extrabold text-white sm:text-3xl">
            Secret Sweet Maid
          </span>
          <span className="text-sm font-semibold text-ciruela">
            Toca el telón para entrar
          </span>
        </button>
      </div>
    </div>
  );
};

export default Telon;
