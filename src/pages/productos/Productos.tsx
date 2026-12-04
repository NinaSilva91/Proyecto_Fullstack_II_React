// PÁGINA: PRODUCTOS (ruta "/productos")  <- mi productos.html de antes
// Acá muestro el catálogo de TODAS las tiendas y lo puedo filtrar por tienda y por maid.
import { useState } from "react";
import { useSearch } from "wouter";
import CatalogoEstado from "../../components/molecules/CatalogoEstado";
import PageTitle from "../../components/atoms/PageTitle";
import ProductoCard from "../../components/molecules/ProductoCard";
import { categorias, tiendaDe } from "../../data/productos";
import { useCatalogo } from "../../hooks/useCatalogo";
import { useCarrito } from "../../hooks/useCarrito";

const Productos = () => {
  const { productos, cargando, error } = useCatalogo();
  const { agregar: onAgregar } = useCarrito();
  // acá guardo qué categoría eligió la persona (empieza en "todas")
  // si llego desde la página de Maids, la dirección trae ?maid=shikku y arranco con ese filtro ya puesto
  const maidPedida = new URLSearchParams(useSearch()).get("maid") ?? "";
  const inicial = categorias.some((c) => c.valor === maidPedida) ? maidPedida : "todas";
  const [categoria, setCategoria] = useState(inicial);
  const [tienda, setTienda] = useState("todas");
  // las tiendas que hay (una por cada jefe/a de tienda + la tienda oficial)
  const tiendas = [...new Set(productos.map(tiendaDe))].sort();

  // filtro la lista cada vez que dibujo; "todas" no filtra
  const visibles = productos.filter(
    (p) => (categoria === "todas" || p.categoria === categoria) && (tienda === "todas" || tiendaDe(p) === tienda),
  );

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle subtitulo="Productos de todas las tiendas de la comunidad, inspirados en nuestras maids.">
        Nuestra Merch
      </PageTitle>

      {/* filtros: por tienda y por maid */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label htmlFor="filtro-tienda" className="font-bold">
          Tienda:
        </label>
        <select id="filtro-tienda" value={tienda} onChange={(e) => setTienda(e.target.value)} className="entrada w-auto">
          <option value="todas">Todas las tiendas</option>
          {tiendas.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <label htmlFor="filtro-categoria" className="font-bold">
          Ver merch de:
        </label>
        <select
          id="filtro-categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="entrada w-auto"
        >
          {categorias.map((c) => (
            <option key={c.valor} value={c.valor}>
              {c.etiqueta}
            </option>
          ))}
        </select>
        <span className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold">
          {visibles.length} {visibles.length === 1 ? "producto" : "productos"}
        </span>
      </div>

      <CatalogoEstado cargando={cargando} error={error} vacio={!cargando && !error && visibles.length === 0} />

      {/* acá dibujo una tarjeta por cada producto; 1 columna en celular, 2 en tablet y 3 en computador */}
      {visibles.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((producto) => (
            <ProductoCard key={producto.codigo} producto={producto} onAgregar={onAgregar} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Productos;
