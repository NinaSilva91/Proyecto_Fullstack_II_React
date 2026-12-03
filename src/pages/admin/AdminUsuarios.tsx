// pages/admin/AdminUsuarios.tsx: LISTA DE USUARIOS (ruta /admin/usuarios), solo Admin.
// Muestra a todas las personas registradas con su tipo (cliente, jefe/a de tienda o admin),
// su trato de maid café y cuándo se registraron. Se puede filtrar por tipo y buscar por nombre o correo.
// Las cuentas de admin se crean directamente en Cognito (grupo "Admin"), no desde el registro.
import { useCallback, useState } from "react";
import PageTitle from "../../components/atoms/PageTitle";
import { listarUsuarios } from "../../clients/admin";
import type { TipoUsuario, UsuarioAdminResponse } from "../../clients/types";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { ETIQUETA_TIPO, filtrarUsuarios } from "../../utils/adminVista";
import { formatearFechaHora } from "../../utils/formato";
import { normalizarTratamiento, tituloMaid } from "../../utils/tratamiento";

const COLOR_TIPO: Record<TipoUsuario, string> = {
  CLIENTE: "bg-rosa-100 text-rosa-500",
  VENDEDOR: "bg-amber-100 text-amber-800",
  ADMIN: "bg-violet-100 text-violet-800",
};

const AdminUsuarios = () => {
  const cargar = useCallback(() => listarUsuarios(), []);
  const { datos: usuarios, cargando, error } = useDatosRemotos<UsuarioAdminResponse[]>(
    cargar,
    [],
    "La lista de usuarios necesita el servidor (modo demostración sin backend).",
  );
  const [tipo, setTipo] = useState<TipoUsuario | "TODOS">("TODOS");
  const [texto, setTexto] = useState("");
  const visibles = filtrarUsuarios(usuarios, tipo, texto);

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle subtitulo="Todas las cuentas registradas y su tipo. Las cuentas admin se crean en Cognito.">Usuarios</PageTitle>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label htmlFor="filtro-tipo" className="font-bold">
          Tipo:
        </label>
        <select
          id="filtro-tipo"
          className="entrada w-auto"
          value={tipo}
          onChange={(e) => setTipo(e.target.value as TipoUsuario | "TODOS")}
        >
          <option value="TODOS">Todos</option>
          <option value="CLIENTE">Clientes</option>
          <option value="VENDEDOR">Jefes/as de tienda</option>
          <option value="ADMIN">Admins</option>
        </select>
        <label htmlFor="buscar-usuario" className="sr-only">
          Buscar por nombre o correo
        </label>
        <input
          id="buscar-usuario"
          className="entrada w-64"
          placeholder="Buscar por nombre o correo"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <span className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold">
          {visibles.length} de {usuarios.length}
        </span>
      </div>

      {error && (
        <p role="alert" className="panel border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}

      <div className="panel overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-ciruela">
            <tr>
              <th className="px-3 py-2">Nombre</th>
              <th className="px-3 py-2">Correo</th>
              <th className="px-3 py-2">Tipo</th>
              <th className="px-3 py-2">Trato</th>
              <th className="px-3 py-2">Comuna</th>
              <th className="px-3 py-2">Registro</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center">
                  Cargando usuarios…
                </td>
              </tr>
            )}
            {!cargando && visibles.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center">
                  No hay usuarios con ese filtro.
                </td>
              </tr>
            )}
            {visibles.map((u) => (
              <tr key={u.id} className="border-t border-rosa-100">
                <td className="px-3 py-2 font-semibold">
                  {u.nombre} {u.apellidos ?? ""}
                </td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2">
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${COLOR_TIPO[u.tipo]}`}>{ETIQUETA_TIPO[u.tipo]}</span>
                </td>
                <td className="px-3 py-2">{u.tipo === "ADMIN" ? "—" : tituloMaid(normalizarTratamiento(u.tratamiento))}</td>
                <td className="px-3 py-2">{u.comuna ?? "—"}</td>
                <td className="px-3 py-2 text-xs">{u.fechaRegistro ? formatearFechaHora(u.fechaRegistro) : "Antes del registro de fechas"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsuarios;
