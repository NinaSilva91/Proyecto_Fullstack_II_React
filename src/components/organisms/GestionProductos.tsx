// ORGANISMO GestionProductos.tsx: tabla + formulario para crear, editar y borrar productos.
// Lo usan DOS páginas con distinto "modo":
//  - modo "admin"    (/admin/productos)    → ve y administra TODO el catálogo, puede marcar destacados
//  - modo "vendedor" (/vendedor/productos) → el JEFE/A DE TIENDA: solo los productos de SU tienda, con código automático
// La foto se sube con la molécula SubirImagen (S3 vía backend).
import { useCallback, useEffect, useState } from "react";
import { crearProducto, actualizarProducto, eliminarProducto, type ProductoAdmin } from "../../clients/admin";
import { ApiError } from "../../clients/api";
import { listarProductos } from "../../clients/productos";
import { listarMisProductos } from "../../clients/vendedor";
import type { ProductoResponse } from "../../clients/types";
import { entorno } from "../../config/entorno";
import { categorias } from "../../data/productos";
import { formatearPrecio } from "../../utils/formato";
import { codigoAutomatico, PRODUCTO_VACIO, TIPOS, validarProducto, type ModoGestion } from "../../utils/productoForm";
import Boton from "../atoms/Boton";
import Photo from "../atoms/Photo";
import Field from "../molecules/Field";
import SubirImagen from "../molecules/SubirImagen";

const desdeProducto = (p: ProductoResponse): ProductoAdmin => ({
  codigo: p.codigo,
  nombre: p.nombre,
  descripcion: p.descripcion,
  precio: p.precio,
  stock: p.stock,
  stockCritico: p.stockCritico ?? null,
  categoria: p.categoria,
  tipo: p.tipo,
  imagen: p.imagen,
  destacado: p.destacado ?? false,
});

interface GestionProductosProps {
  modo: ModoGestion;
}

const GestionProductos = ({ modo }: GestionProductosProps) => {
  const esAdmin = modo === "admin";
  const [productos, setProductos] = useState<ProductoResponse[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [modoEdicion, setModoEdicion] = useState(false);
  const [form, setForm] = useState<ProductoAdmin>(PRODUCTO_VACIO);
  const [errorForm, setErrorForm] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState("");

  const recargar = useCallback(async () => {
    try {
      setProductos(esAdmin ? await listarProductos() : await listarMisProductos());
      setError("");
    } catch (problema) {
      setError(problema instanceof Error ? problema.message : "No pudimos cargar los productos.");
    }
  }, [esAdmin]);

  useEffect(() => {
    let vivo = true;
    const cargar = async () => {
      if (!entorno.apiUrl) {
        setError("Administrar productos necesita el servidor de la tienda (modo demostración sin backend).");
        setCargando(false);
        return;
      }
      setCargando(true);
      await recargar();
      if (vivo) setCargando(false);
    };
    void cargar();
    return () => {
      vivo = false;
    };
  }, [recargar]);

  const campo = (nombre: keyof ProductoAdmin, valor: string | number | boolean | null) =>
    setForm((actual) => ({ ...actual, [nombre]: valor }));

  const limpiar = () => {
    setForm(PRODUCTO_VACIO);
    setModoEdicion(false);
    setErrorForm("");
  };

  const guardar = async () => {
    setErrorForm("");
    setAviso("");
    const problema = validarProducto(form);
    if (problema) {
      setErrorForm(problema);
      return;
    }
    setGuardando(true);
    try {
      const cuerpo: ProductoAdmin = {
        ...form,
        codigo: form.codigo.trim() || codigoAutomatico(),
        destacado: esAdmin ? form.destacado : false,
      };
      if (modoEdicion) {
        await actualizarProducto(cuerpo.codigo, cuerpo);
        setAviso(`Producto "${cuerpo.nombre}" actualizado.`);
      } else {
        await crearProducto(cuerpo);
        setAviso(`Producto "${cuerpo.nombre}" publicado en la tienda.`);
      }
      limpiar();
      await recargar();
    } catch (problema) {
      setErrorForm(problema instanceof ApiError ? problema.message : "No pudimos guardar el producto. Inténtalo de nuevo.");
    } finally {
      setGuardando(false);
    }
  };

  const editar = (producto: ProductoResponse) => {
    setModoEdicion(true);
    setErrorForm("");
    setAviso("");
    setForm(desdeProducto(producto));
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const borrar = async (producto: ProductoResponse) => {
    setAviso("");
    if (!window.confirm(`¿Seguro que quieres eliminar "${producto.nombre}" (${producto.codigo})?`)) return;
    try {
      await eliminarProducto(producto.codigo);
      setAviso(`Producto "${producto.nombre}" eliminado.`);
      if (modoEdicion && form.codigo === producto.codigo) limpiar();
      await recargar();
    } catch (problema) {
      setError(problema instanceof ApiError ? problema.message : "No pudimos eliminar el producto.");
    }
  };

  return (
    <>
      {aviso && (
        <p role="status" className="panel mb-4 max-w-6xl border-emerald-500 font-semibold text-emerald-700">
          {aviso}
        </p>
      )}
      {error && (
        <p role="alert" className="panel mb-4 max-w-6xl border-rosa-400 font-semibold text-rosa-500">
          {error}
        </p>
      )}

      <div className="panel mb-8 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b-2 border-rosa-200 text-xs uppercase text-ciruela">
              <th className="px-3 py-2">Foto</th>
              <th className="px-3 py-2">Código</th>
              <th className="px-3 py-2">Nombre</th>
              <th className="px-3 py-2">Categoría</th>
              <th className="px-3 py-2">Precio</th>
              <th className="px-3 py-2">Stock</th>
              {esAdmin && <th className="px-3 py-2">Tienda</th>}
                            <th className="px-3 py-2 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr>
                <td colSpan={8} className="px-3 py-4 text-center text-ciruela">
                  Cargando productos…
                </td>
              </tr>
            )}
            {!cargando && productos.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-4 text-center text-ciruela">
                  No hay productos todavía. Usa el formulario de abajo para crear el primero.
                </td>
              </tr>
            )}
            {!cargando &&
              productos.map((p) => (
                <tr key={p.codigo} className="border-b border-rosa-100">
                  <td className="px-3 py-2">
                    <Photo src={p.imagen} alt={p.nombre} className="h-10 w-10 rounded-lg" />
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{p.codigo}</td>
                  <td className="px-3 py-2 font-semibold">
                    {p.nombre} {p.destacado ? "⭐" : ""}
                  </td>
                  <td className="px-3 py-2 capitalize">{p.categoria}</td>
                  <td className="px-3 py-2">{formatearPrecio(p.precio)}</td>
                  <td className="px-3 py-2">
                    {p.stock <= (p.stockCritico ?? -1) ? <span className="font-bold text-rose-700">{p.stock} (bajo)</span> : p.stock}
                  </td>
                                    {esAdmin && <td className="px-3 py-2 text-xs">{p.vendedorNombre ?? "Tienda oficial"}</td>}
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    <button type="button" className="boton-suave mr-2 px-3 py-1 text-xs" onClick={() => editar(p)}>
                      Editar
                    </button>
                    <button type="button" className="boton-suave px-3 py-1 text-xs" onClick={() => void borrar(p)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="panel max-w-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-extrabold">
            {modoEdicion ? `Editando "${form.nombre}" (${form.codigo})` : "Nuevo producto"}
          </h3>
          {modoEdicion && (
            <button type="button" onClick={limpiar} className="text-sm font-bold text-rosa-500">
              Cancelar edición
            </button>
          )}
        </div>

        <SubirImagen valor={form.imagen} onCambio={(ruta) => campo("imagen", ruta)} />

        <div className="grid gap-x-6 sm:grid-cols-2">
          <Field id="gp-nombre" label="Nombre" value={form.nombre} maxLength={100} onChange={(v) => campo("nombre", v)} />
          <Field
            id="gp-codigo"
            label={esAdmin ? "Código" : "Código (opcional)"}
            value={form.codigo}
            maxLength={20}
            onChange={(v) => campo("codigo", v.toUpperCase().replace(/\s/g, ""))}
            deshabilitado={modoEdicion}
            ayuda={modoEdicion ? "El código no se cambia al editar." : "Si lo dejas vacío, lo creamos automáticamente."}
          />
          <Field id="gp-precio" label="Precio (pesos)" type="number" value={String(form.precio || "")}
            onChange={(v) => campo("precio", Number(v) || 0)} />
          <Field id="gp-stock" label="Stock (unidades)" type="number" value={String(form.stock || "")}
            onChange={(v) => campo("stock", Number(v) || 0)} />
          <Field id="gp-stockcritico" label="Avisarme cuando queden (opcional)" type="number"
            value={form.stockCritico == null ? "" : String(form.stockCritico)}
            onChange={(v) => campo("stockCritico", v === "" ? null : Number(v))} />
          <Field id="gp-categoria" label="Categoría (maid)" value={form.categoria}
            opciones={categorias.filter((c) => c.valor !== "todas").map((c) => ({ valor: c.valor, etiqueta: c.etiqueta }))}
            textoOpcionVacia="Elegir categoría" onChange={(v) => campo("categoria", v)} />
          <Field id="gp-tipo" label="Tipo de producto" value={form.tipo} opciones={TIPOS}
            textoOpcionVacia="Elegir tipo" onChange={(v) => campo("tipo", v)} />
        </div>
        <Field id="gp-descripcion" label="Descripción" value={form.descripcion} maxLength={500} multilinea
          onChange={(v) => campo("descripcion", v)} />

        {esAdmin && (
          <label className="mb-4 flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" className="h-5 w-5 accent-rosa-500" checked={form.destacado}
              onChange={(e) => campo("destacado", e.target.checked)} />
            Producto destacado (aparece en el inicio)
          </label>
        )}

        {errorForm && (
          <p role="alert" className="mb-2 text-sm font-semibold text-rose-700">
            {errorForm}
          </p>
        )}

        <div className="flex gap-3">
          <Boton disabled={guardando} onClick={() => void guardar()}>
            {guardando ? "Guardando…" : modoEdicion ? "Guardar cambios" : esAdmin ? "Crear producto" : "Agregar producto"}
          </Boton>
          <Boton variante="suave" onClick={limpiar}>
            Limpiar
          </Boton>
        </div>
      </div>
    </>
  );
};

export default GestionProductos;
