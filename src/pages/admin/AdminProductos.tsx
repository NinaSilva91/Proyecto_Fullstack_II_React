// pages/admin/AdminProductos.tsx: MANTENEDOR DE PRODUCTOS de la administradora.
// Toda la tabla y el formulario viven en el organismo GestionProductos (lo comparte con el panel de vendedor);
// en modo "admin" se ve TODO el catálogo (también lo que publicaron los vendedores) y se pueden marcar destacados.
// Requiere sesión de Admin (App.tsx lo envuelve con RequiereAdmin).
import PageTitle from "../../components/atoms/PageTitle";
import GestionProductos from "../../components/organisms/GestionProductos";

const AdminProductos = () => (
  <>
    <PageTitle subtitulo="Crear, editar y eliminar los productos del catálogo (de la tienda y de los vendedores).">
      Mantenedor de Productos
    </PageTitle>
    <GestionProductos modo="admin" />
  </>
);

export default AdminProductos;
