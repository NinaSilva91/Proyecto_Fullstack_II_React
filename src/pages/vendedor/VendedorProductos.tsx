// pages/vendedor/VendedorProductos.tsx: "MIS PRODUCTOS" del vendedor (ruta /vendedor/productos).
// Publica productos nuevos con su foto, edita precio/stock y los borra. Solo ve los SUYOS:
// el backend (GET /productos/mios y los permisos de PUT/DELETE) se encarga de eso.
import PageTitle from "../../components/atoms/PageTitle";
import GestionProductos from "../../components/organisms/GestionProductos";

const VendedorProductos = () => (
  <>
    <PageTitle subtitulo="Publica tu merch con foto, ajusta precio y stock. Los cambios se ven al instante en la tienda.">
      Mis productos
    </PageTitle>
    <GestionProductos modo="vendedor" />
  </>
);

export default VendedorProductos;
