// App.tsx: el "centro" de la tienda.
//  1) Envuelvo todo con los Providers (sesión → catálogo → carrito): así cualquier página
//     lee lo que necesita con un hook de Context, sin pasar props de mano en mano.
//  2) LayoutPrincipal dibuja el menú, el contenido y el pie.
//  3) <Switch> de Wouter mira la dirección y muestra solo la <Route> que coincide.
//  4) Las páginas privadas van dentro de <RutaProtegida> (login activo) o <RequiereAdmin> (rol Admin).
import { Route, Router, Switch } from "wouter";
import LayoutPrincipal from "./components/templates/LayoutPrincipal";
import RequiereAdmin from "./components/templates/RequiereAdmin";
import RutaProtegida from "./components/templates/RutaProtegida";
import { CarritoProvider } from "./contexts/CarritoContext";
import { CatalogoProvider } from "./contexts/CatalogoContext";
import { SesionProvider } from "./contexts/SesionContext";
import Admin from "./pages/admin/Admin";
import AdminMensajes from "./pages/admin/AdminMensajes";
import AdminProductos from "./pages/admin/AdminProductos";
import Carrito from "./pages/carrito/Carrito";
import Contacto from "./pages/contacto/Contacto";
import Cuenta from "./pages/cuenta/Cuenta";
import Eventos from "./pages/eventos/Eventos";
import Historia from "./pages/historia/Historia";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import Maids from "./pages/maids/Maids";
import NotFound from "./pages/not-found/NotFound";
import ProductoDetalle from "./pages/producto-detalle/ProductoDetalle";
import Productos from "./pages/productos/Productos";
import Register from "./pages/register/Register";

export const Rutas = () => (
  <Switch>
    {/* públicas */}
    <Route path="/" component={Home} />
    <Route path="/historia" component={Historia} />
    <Route path="/maids" component={Maids} />
    <Route path="/eventos" component={Eventos} />
    <Route path="/productos" component={Productos} />
    <Route path="/productos/:codigo" component={ProductoDetalle} />
    <Route path="/carrito" component={Carrito} />
    <Route path="/login" component={Login} />
    <Route path="/register" component={Register} />
    <Route path="/contacto" component={Contacto} />

    {/* seguras: solo con login activo */}
    <Route path="/cuenta">
      <RutaProtegida>
        <Cuenta />
      </RutaProtegida>
    </Route>

    {/* seguras + rol Admin (los 2 mantenedores) */}
    <Route path="/admin">
      <RequiereAdmin>
        <Admin />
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
