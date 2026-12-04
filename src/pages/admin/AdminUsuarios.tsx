// pages/admin/AdminUsuarios.tsx: LISTA DE USUARIOS (ruta /admin/usuarios), solo Admin.
// Muestra a todas las personas registradas con su tipo (cliente, jefe/a de tienda o admin),
// su trato de maid café y cuándo se registraron. Se puede filtrar por tipo y buscar por nombre o correo.
// La admin puede CREAR, EDITAR y ELIMINAR cuentas de clientes y de jefes/as de tienda (Cognito + base).
// Las cuentas de admin se crean directamente en Cognito (grupo "Admin") y aquí no se pueden tocar.
import { useCallback, useState, type FormEvent } from "react";
import PageTitle from "../../components/atoms/PageTitle";
import Field from "../../components/molecules/Field";
import { crearUsuario, editarUsuario, eliminarUsuario, listarUsuarios } from "../../clients/admin";
import type { TipoUsuario, UsuarioAdminResponse } from "../../clients/types";
import { formularioUsuarioVacio, validarFormularioUsuario, type FormularioUsuario } from "../../utils/adminVista";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { ETIQUETA_TIPO, filtrarUsuarios } from "../../utils/adminVista";
import { formatearFechaHora } from "../../utils/formato";
import { normalizarTratamiento, OPCIONES_TRATAMIENTO, tituloMaid } from "../../utils/tratamiento";

const COLOR_TIPO: Record<TipoUsuario, string> = {
  CLIENTE: "bg-rosa-100 text-rosa-500",
  VENDEDOR: "bg-amber-100 text-amber-800",
  ADMIN: "bg-violet-100 text-violet-800",
};

const AdminUsuarios = () => {
  const cargar = useCallback(() => listarUsuarios(), []);
  const { datos: usuarios, cargando, error, recargar } = useDatosRemotos<UsuarioAdminResponse[]>(
    cargar,
    [],
    "La lista de usuarios necesita el servidor (modo demostración sin backend).",
  );
  const [tipo, setTipo] = useState<TipoUsuario | "TODOS">("TODOS");
  const [texto, setTexto] = useState("");
  const visibles = filtrarUsuarios(usuarios, tipo, texto);

  // ---- formulario de crear / editar ----
  const [form, setForm] = useState<FormularioUsuario | null>(null); // null = formulario cerrado
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [erroresForm, setErroresForm] = useState<Partial<Record<keyof FormularioUsuario, string>>>({});
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  const abrirNuevo = () => {
    setForm(formularioUsuarioVacio());
    setEditandoId(null);
    setErroresForm({});
  };
  const abrirEditar = (u: UsuarioAdminResponse) => {
    setForm({
      email: u.email,
      nombre: u.nombre,
      apellidos: u.apellidos ?? "",
      tipo: u.tipo === "VENDEDOR" ? "VENDEDOR" : "CLIENTE",
      nombreTienda: u.nombreTienda ?? "",
      tratamiento: normalizarTratamiento(u.tratamiento),
      comuna: u.comuna ?? "",
    });
    setEditandoId(u.id);
    setErroresForm({});
  };
  const campo = (k: keyof FormularioUsuario) => (v: string) => setForm((f) => (f ? { ...f, [k]: v } : f));

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const errores = validarFormularioUsuario(form, editandoId !== null);
    setErroresForm(errores);
    if (Object.values(errores).some(Boolean)) return;
    const datos = {
      nombre: form.nombre.trim(),
      apellidos: form.apellidos.trim() || undefined,
      tipo: form.tipo,
      nombreTienda: form.tipo === "VENDEDOR" ? form.nombreTienda.trim() : undefined,
      tratamiento: form.tipo === "CLIENTE" ? form.tratamiento : undefined,
      comuna: form.comuna.trim() || undefined,
    };
    setGuardando(true);
    try {
      if (editandoId) {
        await editarUsuario(editandoId, datos);
        setAviso({ ok: true, texto: `Cuenta de ${datos.nombre} actualizada.` });
      } else {
        await crearUsuario({ ...datos, email: form.email.trim() });
        setAviso({ ok: true, texto: `Cuenta creada. A ${form.email.trim()} le llegará una contraseña temporal.` });
      }
      setForm(null);
      setEditandoId(null);
      await recargar();
    } catch (problema) {
      setAviso({ ok: false, texto: problema instanceof Error ? problema.message : "No pudimos guardar la cuenta." });
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (u: UsuarioAdminResponse) => {
    const extra = u.tipo === "VENDEDOR" ? " Su tienda se cierra y se borran sus productos." : "";
    if (!window.confirm(`¿Eliminar la cuenta de ${u.nombre} (${u.email})? No se puede deshacer.${extra}`)) return;
    try {
      await eliminarUsuario(u.id);
      setAviso({ ok: true, texto: `Cuenta de ${u.nombre} eliminada.` });
      await recargar();
    } catch (problema) {
      setAviso({ ok: false, texto: problema instanceof Error ? problema.message : "No pudimos eliminar la cuenta." });
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle subtitulo="Crea, edita o elimina cuentas de clientes y jefes/as de tienda. Las cuentas admin se crean en Cognito.">Usuarios</PageTitle>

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
        <button type="button" className="boton ml-auto" onClick={abrirNuevo}>
          Nueva cuenta
        </button>
      </div>

      {aviso && (
        <p role={aviso.ok ? "status" : "alert"} className={`panel mb-4 font-semibold ${aviso.ok ? "text-emerald-700" : "text-rose-700"}`}>
          {aviso.texto}
        </p>
      )}

      {form && (
        <form onSubmit={(e) => void guardar(e)} className="panel mb-5" noValidate aria-label="Formulario de cuenta">
          <h3 className="mb-3 text-lg font-extrabold text-rosa-500">{editandoId ? `Editar cuenta de ${form.email}` : "Nueva cuenta"}</h3>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {!editandoId && (
              <Field id="au-email" label="Correo" type="email" value={form.email} onChange={campo("email")} error={erroresForm.email} />
            )}
            <Field id="au-tipo" label="Tipo de cuenta" value={form.tipo} onChange={campo("tipo")}
              opciones={[{ valor: "CLIENTE", etiqueta: "Cliente" }, { valor: "VENDEDOR", etiqueta: "Jefe/a de tienda" }]} />
            <Field id="au-nombre" label="Nombre" value={form.nombre} onChange={campo("nombre")} error={erroresForm.nombre} />
            <Field id="au-apellidos" label="Apellidos" value={form.apellidos} onChange={campo("apellidos")} />
            {form.tipo === "VENDEDOR" && (
              <Field id="au-tienda" label="Nombre de la tienda" value={form.nombreTienda} onChange={campo("nombreTienda")}
                error={erroresForm.nombreTienda} maxLength={60} ayuda="Único: 1 jefe/a de tienda = 1 tienda." />
            )}
            {form.tipo === "CLIENTE" && (
              <Field id="au-trato" label="Trato de maid café" value={form.tratamiento} onChange={campo("tratamiento")}
                opciones={OPCIONES_TRATAMIENTO} />
            )}
            <Field id="au-comuna" label="Comuna" value={form.comuna} onChange={campo("comuna")} />
          </div>
          {!editandoId && (
            <p className="mb-3 text-xs text-ciruela">Cognito le enviará a ese correo una contraseña temporal; al entrar, la página le pedirá crear la suya.</p>
          )}
          <div className="flex gap-2">
            <button type="submit" className="boton" disabled={guardando}>
              {guardando ? "Guardando…" : editandoId ? "Guardar cambios" : "Crear cuenta"}
            </button>
            <button type="button" className="boton-suave" onClick={() => setForm(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )}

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
              <th className="px-3 py-2">Tienda</th>
              <th className="px-3 py-2">Trato</th>
              <th className="px-3 py-2">Comuna</th>
              <th className="px-3 py-2">Registro</th>
              <th className="px-3 py-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan={8} className="px-3 py-4 text-center">
                  Cargando usuarios…
                </td>
              </tr>
            )}
            {!cargando && visibles.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-4 text-center">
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
                <td className="px-3 py-2">{u.nombreTienda ?? "—"}</td>
                <td className="px-3 py-2">{u.tipo === "CLIENTE" ? tituloMaid(normalizarTratamiento(u.tratamiento)) : "—"}</td>
                <td className="px-3 py-2">{u.comuna ?? "—"}</td>
                <td className="px-3 py-2 text-xs">{u.fechaRegistro ? formatearFechaHora(u.fechaRegistro) : "Antes del registro de fechas"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {u.tipo === "ADMIN" ? (
                    <span className="text-xs text-ciruela">Se maneja en Cognito</span>
                  ) : (
                    <>
                      <button type="button" className="boton-suave mr-1 px-3 py-1 text-xs" onClick={() => abrirEditar(u)}>
                        Editar
                      </button>
                      <button type="button" className="boton-suave px-3 py-1 text-xs" onClick={() => void eliminar(u)}>
                        Eliminar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsuarios;
