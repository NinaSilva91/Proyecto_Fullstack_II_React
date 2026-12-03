// Menu.tsx: acá hice el menú de navegación (mi <nav> rosado de antes).
// - En computador: queda a la izquierda, fijo, como mi columna de 2 de 12.
// - En celular: es una barra arriba con un botón ☰ que abre y cierra los links.
// Uso <Link> de wouter en vez de <a href> para cambiar de página sin recargar todo.
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCarrito } from "../../hooks/useCarrito";
import { useSesionContext } from "../../hooks/useSesionContext";
import { etiquetaRol } from "../../utils/roles";
import type { Rol } from "../../utils/storage";
import { saludoMaid } from "../../utils/tratamiento";
import Insignia from "../atoms/Insignia";
import Photo from "../atoms/Photo";

// Cada tipo de usuario ve un menú DISTINTO:
//  - sin sesión: lo público (Inicio, Historia, Eventos) + Iniciar sesión / Registrarme
//  - Cliente: la tienda completa para comprar + sus pedidos
//  - Jefe/a de tienda (rol Vendedor): la gestión de SU tienda
//  - Admin (dueña de la plataforma): el panel con todas las tiendas, usuarios y visitas
interface Enlace {
  href: string;
  texto: string;
}

const PUBLICOS: Enlace[] = [
  { href: "/", texto: "Inicio" },
  { href: "/historia", texto: "Nuestra historia" },
  { href: "/eventos", texto: "Eventos" },
];

const TIENDA: Enlace[] = [
  { href: "/", texto: "Inicio" },
  { href: "/historia", texto: "Nuestra historia" },
  { href: "/maids", texto: "Maids" },
  { href: "/eventos", texto: "Eventos" },
  { href: "/productos", texto: "Nuestra Merch" },
  { href: "/carrito", texto: "Carrito" },
  { href: "/contacto", texto: "Contacto" },
];

export const enlacesDe = (rol: Rol | null): { principales: Enlace[]; titulo: string; propios: Enlace[] } => {
  if (rol === "Admin")
    return {
      principales: [
        { href: "/", texto: "Inicio" },
        { href: "/eventos", texto: "Eventos" },
      ],
      titulo: "Administración",
      propios: [
        { href: "/admin", texto: "Dashboard general" },
        { href: "/admin/usuarios", texto: "Usuarios" },
        { href: "/admin/productos", texto: "Productos" },
        { href: "/admin/pedidos", texto: "Pedidos" },
        { href: "/admin/mensajes", texto: "Mensajes" },
        { href: "/cuenta", texto: "Mi cuenta" },
      ],
    };
  if (rol === "Vendedor")
    return {
      principales: [
        { href: "/", texto: "Inicio" },
        { href: "/eventos", texto: "Eventos" },
        { href: "/productos", texto: "Ver todas las tiendas" },
      ],
      titulo: "Mi tienda",
      propios: [
        { href: "/vendedor", texto: "Dashboard de mi tienda" },
        { href: "/vendedor/productos", texto: "Mis productos" },
        { href: "/vendedor/ventas", texto: "Mis ventas" },
        { href: "/vendedor/clientes", texto: "Mis clientes" },
        { href: "/cuenta", texto: "Mi cuenta" },
      ],
    };
  if (rol === "Cliente")
    return {
      principales: TIENDA,
      titulo: "Mis compras",
      propios: [
        { href: "/mis-pedidos", texto: "Mis pedidos" },
        { href: "/cuenta", texto: "Mi cuenta" },
      ],
    };
  return { principales: PUBLICOS, titulo: "", propios: [] };
};

const Menu = () => {
  // ORGANISMO: lee la sesión y el carrito desde los Contexts (ya no por props)
  const { sesion, cerrarSesion: onLogout } = useSesionContext();
  const { unidades: cantidadCarrito } = useCarrito();
  const [abierto, setAbierto] = useState(false); // ¿está abierto el menú del celular?
  const [ubicacion] = useLocation(); // la dirección actual, por ejemplo "/productos"

  const cerrar = () => setAbierto(false);

  // acá reviso si el link es la página donde estoy, para subrayarlo
  // "/" y "/vendedor" se marcan solo si es exactamente esa página (si no, "/vendedor/ventas" marcaría ambos)
  const esActivo = (href: string) =>
    href === "/" || href === "/vendedor" || href === "/admin" ? ubicacion === href : ubicacion.startsWith(href);
  const { principales, titulo, propios } = enlacesDe(sesion?.rol ?? null);
  const claseLink = (href: string) =>
    `flex items-center justify-between rounded-full px-4 py-2 font-bold text-white transition ${
      esActivo(href) ? "bg-white/90 !text-rosa-500 shadow" : "hover:bg-white/25"
    }`;

  const contador = <Insignia etiqueta="Productos en el carrito">{cantidadCarrito}</Insignia>;

  return (
    <header className="sticky top-0 z-40 bg-rosa-300 text-white shadow-lg shadow-rosa-300/40 lg:col-span-3 lg:h-screen lg:self-start lg:overflow-y-auto lg:rounded-r-3xl xl:col-span-2">
      {/* fila de arriba: el logo y el botón ☰ (el botón solo aparece en celular) */}
      <div className="flex items-center justify-between px-4 py-3 lg:flex-col lg:gap-2 lg:px-5 lg:pt-8 lg:pb-4">
        <Link href="/" onClick={cerrar} className="marco-nombre bg-white/15 text-lg font-extrabold leading-tight text-white lg:mt-2 lg:text-center lg:text-xl">
          Secret Sweet Maid
        </Link>
        <button
          type="button"
          className="rounded-full bg-white/25 px-3 py-1 text-xl lg:hidden"
          onClick={() => setAbierto(!abierto)}
          aria-expanded={abierto}
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        >
          {abierto ? "✕" : "☰"}
        </button>
      </div>

      {/* los links: en celular están escondidos hasta tocar ☰ y en computador se ven siempre */}
      <nav className={`${abierto ? "block" : "hidden"} px-4 pb-6 lg:block lg:px-5`}>
        <ul className="flex flex-col gap-1.5">
          {principales.map((e) => (
            <li key={e.href}>
              <Link href={e.href} onClick={cerrar} className={claseLink(e.href)}>
                {e.texto}
                {e.href === "/carrito" && contador}
              </Link>
            </li>
          ))}
        </ul>
        <hr className="my-4 border-white/40" />

        {/* acá cambia según haya sesión iniciada o no */}
        {sesion ? (
          <div className="text-center">
            {sesion.foto && (
              <Photo src={sesion.foto} alt="Mi foto de perfil" className="mx-auto mb-2 h-16 w-16 rounded-full border-4 border-white object-cover shadow" />
            )}
            {/* saludo de maid café: "Ojou-sama Carla", "Goshujin-sama Diego" u "Okyaku-sama Alex" */}
            {/* el saludo de maid café es solo para clientes; jefes/as y admin ven "Hola, nombre" */}
            {sesion.rol !== "Cliente" ? (
              <p className="text-sm font-bold">Hola, {sesion.nombre}</p>
            ) : (
              <p className="text-sm font-semibold">
                Okaerinasaimase,
                <span className="block whitespace-nowrap text-base font-extrabold">{saludoMaid(sesion.nombre, sesion.tratamiento)}</span>
              </p>
            )}
            {sesion.rol !== "Cliente" && (
              <p className="mb-3 inline-block rounded-full bg-white/30 px-3 py-0.5 text-xs font-bold">
                {etiquetaRol(sesion.rol)}
                {sesion.rol === "Vendedor" && sesion.tienda ? ` · ${sesion.tienda}` : ""}
              </p>
            )}
            {sesion.rol === "Cliente" && <div className="mb-3" />}
            {/* la sección propia de cada rol: "Mis compras", "Mi tienda" o "Administración" */}
            <p className="mb-1 px-4 text-left text-xs font-extrabold uppercase tracking-widest text-white/80">{titulo}</p>
            <ul className="mb-3 flex flex-col gap-1.5 text-left">
              {propios.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} onClick={cerrar} className={claseLink(e.href)}>
                    {e.texto}
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="boton-suave w-full"
              onClick={() => {
                cerrar();
                onLogout();
              }}
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            <li className="mb-2 px-2 text-center text-sm font-semibold">
              Inicia sesión para comprar la merch y conocer a las maids.
            </li>
            <li>
              <Link href="/login" onClick={cerrar} className={claseLink("/login")}>
                Iniciar sesión
              </Link>
            </li>
            <li>
              <Link href="/register" onClick={cerrar} className={claseLink("/register")}>
                Registrarme
              </Link>
            </li>
          </ul>
        )}
      </nav>
    </header>
  );
};

export default Menu;
