// pages/vendedor/VendedorProductos.tsx: PRODUCTOS de la tienda (ruta /vendedor/productos).
// La dueña agrega productos nuevos con su foto, edita precio/stock, marca destacados y quita productos.
import PageTitle from "../../components/atoms/PageTitle";
import GestionProductos from "../../components/organisms/GestionProductos";

const VendedorProductos = () => (
  <>
    <PageTitle subtitulo="Agrega o quita productos, ajusta precio y stock. Los cambios se ven al instante en la tienda.">
      Productos de la tienda
    </PageTitle>
    <GestionProductos modo="vendedor" />
  </>
);

export default VendedorProductos;
