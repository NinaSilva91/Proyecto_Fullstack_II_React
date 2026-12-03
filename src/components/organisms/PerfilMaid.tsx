// ORGANISMO PerfilMaid.tsx: "Mi perfil" dentro de Mi cuenta.
// La persona elige su foto de perfil (se sube a S3) y cómo quiere que la tienda la salude
// (Ojou-sama, Goshujin-sama u Okyaku-sama). Al guardar, el menú se actualiza al tiro.
import { useState } from "react";
import api, { type Perfil } from "../../clients/api";
import { useSesionContext } from "../../hooks/useSesionContext";
import { guardarSesion } from "../../utils/storage";
import {
  normalizarTratamiento,
  OPCIONES_TRATAMIENTO,
  saludoMaid,
  type Tratamiento,
} from "../../utils/tratamiento";
import Field from "../molecules/Field";
import SubirImagen from "../molecules/SubirImagen";

interface PerfilMaidProps {
  perfil: Perfil | null;
  onGuardado?: (perfil: Perfil) => void;
}

const PerfilMaid = ({ perfil, onGuardado }: PerfilMaidProps) => {
  const { sesion, iniciarLocal } = useSesionContext();
  // el trato de maid café es solo para clientes; jefes/as de tienda y admin solo cambian su foto
  const sinTrato = sesion?.rol !== "Cliente";
  const [tratamiento, setTratamiento] = useState<Tratamiento>(
    normalizarTratamiento(perfil?.tratamiento ?? sesion?.tratamiento),
  );
  const [foto, setFoto] = useState(perfil?.fotoPerfil ?? sesion?.foto ?? "");
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(
    null,
  );

  const guardar = async () => {
    if (!sesion) return;
    setGuardando(true);
    setAviso(null);
    try {
      const actualizado = await api.actualizarPerfil({
        tratamiento,
        fotoPerfil: foto,
      });
      const nueva = { ...sesion, tratamiento, foto: foto || undefined };
      guardarSesion(nueva);
      iniciarLocal(nueva); // el menú cambia el saludo y la foto al tiro
      onGuardado?.(actualizado);
      setAviso({
        ok: true,
        texto: sinTrato
          ? "Listo, tu perfil quedó guardado."
          : `Listo, desde ahora te saludamos como ${saludoMaid(sesion.nombre, tratamiento)}.`,
      });
    } catch (problema) {
      setAviso({
        ok: false,
        texto:
          problema instanceof Error
            ? problema.message
            : "No pudimos guardar tu perfil.",
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="panel mb-6 p-6">
      <h3 className="mb-3 text-lg font-extrabold text-rosa-500">Mi perfil</h3>
      <SubirImagen
        valor={foto}
        onCambio={setFoto}
        carpeta="perfiles"
        etiqueta="Foto de perfil"
      />
      {foto && (
        <button
          type="button"
          className="mb-4 text-xs font-bold text-rosa-500 underline"
          onClick={() => setFoto("")}
        >
          Quitar foto
        </button>
      )}
      {/* el trato de maid café es solo para clientes */}
      {!sinTrato && (
        <Field
          id="perfil-tratamiento"
          label="¿Cómo quieres que te llamemos?"
          value={tratamiento}
          onChange={(v) => setTratamiento(normalizarTratamiento(v))}
          opciones={OPCIONES_TRATAMIENTO}
          textoOpcionVacia="Elige tu trato de maid café"
        />
      )}
      {sesion && !sinTrato && (
        <p className="mb-4 text-sm">
          Vista previa:{" "}
          <strong>{saludoMaid(sesion.nombre, tratamiento)}</strong>
        </p>
      )}
      <button
        type="button"
        className="boton"
        disabled={guardando}
        onClick={() => void guardar()}
      >
        {guardando ? "Guardando…" : "Guardar perfil"}
      </button>
      {aviso && (
        <p
          role={aviso.ok ? "status" : "alert"}
          className={`mt-3 text-sm font-semibold ${aviso.ok ? "text-emerald-700" : "text-rose-700"}`}
        >
          {aviso.texto}
        </p>
      )}
    </section>
  );
};

export default PerfilMaid;
