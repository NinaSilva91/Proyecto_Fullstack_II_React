// App.tsx: el "centro" de la tienda.
//  1) Envuelvo todo con los Providers (sesión → catálogo → carrito): así cualquier página
//     lee lo que necesita con un hook de Context, sin pasar props de mano en mano.
//  2) LayoutPrincipal dibuja el menú, el contenido y el pie.
//  3) <Switch> de Wouter mira la dirección y muestra solo la <Route> que coincide.
//  4) Solo /login y /register son públicas. El resto va dentro de <RutaProtegida> (login activo),
//     <RequiereRol> (vendedor/admin) o <RequiereAdmin> (rol Admin).
import { Route, Router, Switch } from "wouter";
import LayoutPrincipal from "./components/templates/LayoutPrincipal";
import RequiereAdmin from "./components/templates/RequiereAdmin";
import RequiereRol from "./components/templates/RequiereRol";
import RutaProtegida from "./components/templates/RutaProtegida";
import { CarritoProvider } from "./contexts/CarritoContext";
import { CatalogoProvider } from "./contexts/CatalogoContext";
import { SesionProvider } from "./contexts/SesionContext";
import { useEffect } from "react";
import AdminPanel from "./pages/admin/AdminPanel";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import AdminMensajes from "./pages/admin/AdminMensajes";
import AdminProductos from "./pages/admin/AdminProductos";
import Carrito from "./pages/carrito/Carrito";
import Checkout from "./pages/checkout/Checkout";
import Contacto from "./pages/contacto/Contacto";
import Cuenta from "./pages/cuenta/Cuenta";
import Eventos from "./pages/eventos/Eventos";
import Historia from "./pages/historia/Historia";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import Maids from "./pages/maids/Maids";
import MisPedidos from "./pages/mis-pedidos/MisPedidos";
import NotFound from "./pages/not-found/NotFound";
import ProductoDetalle from "./pages/producto-detalle/ProductoDetalle";
import Productos from "./pages/productos/Productos";
import Register from "./pages/register/Register";
import VendedorClientes from "./pages/vendedor/VendedorClientes";
import VendedorPanel from "./pages/vendedor/VendedorPanel";
import VendedorProductos from "./pages/vendedor/VendedorProductos";
import VendedorVentas from "./pages/vendedor/VendedorVentas";
import { registrarVisita } from "./utils/visitas";

// envuelve una página para que solo se vea con sesión iniciada
const privada = (Pagina: () => React.JSX.Element) => () => (
  <RutaProtegida>
    <Pagina />
  </RutaProtegida>
);

const soloVendedor = (Pagina: () => React.JSX.Element) => () => (
  <RutaProtegida>
    <RequiereRol roles={["Vendedor"]} titulo="Zona de jefes de tienda">
      <Pagina />
    </RequiereRol>
  </RutaProtegida>
);


// se crean UNA sola vez (fuera del render) para que las páginas no se vuelvan a montar en cada cambio
const MaidsSegura = privada(Maids);
const ProductosSegura = privada(Productos);
const ProductoDetalleSegura = privada(ProductoDetalle);
const CarritoSegura = privada(Carrito);
const ContactoSegura = privada(Contacto);
const CuentaSegura = privada(Cuenta);
const MisPedidosSegura = privada(MisPedidos);
const CheckoutSegura = privada(Checkout);
const VendedorPanelSegura = soloVendedor(VendedorPanel);
const VendedorProductosSegura = soloVendedor(VendedorProductos);
const VendedorVentasSegura = soloVendedor(VendedorVentas);
const VendedorClientesSegura = soloVendedor(VendedorClientes);

export const Rutas = () => (
  <Switch>
    {/* públicas: cualquiera las ve, aunque no tenga cuenta */}
    <Route path="/" component={Home} />
    <Route path="/historia" component={Historia} />
    <Route path="/eventos" component={Eventos} />
    <Route path="/login" component={Login} />
    <Route path="/register" component={Register} />

    {/* la tienda para comprar se ve DESPUÉS de iniciar sesión (sin sesión → /login y vuelve después) */}
    <Route path="/maids" component={MaidsSegura} />
    <Route path="/productos" component={ProductosSegura} />
    <Route path="/productos/:codigo" component={ProductoDetalleSegura} />
    <Route path="/carrito" component={CarritoSegura} />
    <Route path="/contacto" component={ContactoSegura} />
    <Route path="/cuenta" component={CuentaSegura} />

    {/* cliente (y cualquiera que compre): historial y pago simulado */}
    <Route path="/mis-pedidos" component={MisPedidosSegura} />
    <Route path="/checkout/:id" component={CheckoutSegura} />

    {/* jefe/a de tienda: dashboard, productos y ventas de SU tienda */}
    <Route path="/vendedor" component={VendedorPanelSegura} />
    <Route path="/vendedor/productos" component={VendedorProductosSegura} />
    <Route path="/vendedor/ventas" component={VendedorVentasSegura} />
    <Route path="/vendedor/clientes" component={VendedorClientesSegura} />

    {/* seguras + rol Admin (dueña de la plataforma): dashboard general, usuarios, productos, pedidos y mensajes */}
    <Route path="/admin">
      <RequiereAdmin>
        <AdminPanel />
      </RequiereAdmin>
    </Route>
    <Route path="/admin/usuarios">
      <RequiereAdmin>
        <AdminUsuarios />
      </RequiereAdmin>
    </Route>
    <Route path="/admin/pedidos">
      <RequiereAdmin>
        <VendedorVentas />
      </RequiereAdmin>
    </Route>
    <Route path="/admin/productos">
      <RequiereAdmin>
        <AdminProductos />
      </RequiereAdmin>
    </Route>
    <Route path="/admin/mensajes">
      <RequiereAdmin>
        <AdminMensajes />
      </RequiereAdmin>
    </Route>

    {/* sin "path": atrapa cualquier dirección que no exista (404) */}
    <Route component={NotFound} />
  </Switch>
);

function App() {
  // cuenta UNA visita por pestaña del navegador (el admin la ve en su dashboard)
  useEffect(() => {
    void registrarVisita();
  }, []);
  return (
    <Router>
      <SesionProvider>
        <CatalogoProvider>
          <CarritoProvider>
            <LayoutPrincipal>
              <Rutas />
            </LayoutPrincipal>
          </CarritoProvider>
        </CatalogoProvider>
      </SesionProvider>
    </Router>
  );
}

export default App;
