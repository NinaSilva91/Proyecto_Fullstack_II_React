// pages/vendedor/VendedorProductos.tsx: MIS PRODUCTOS (ruta /vendedor/productos).
// El jefe/a de tienda agrega productos con su foto, edita precio/stock y quita productos. Solo ve los de SU tienda.
import PageTitle from "../../components/atoms/PageTitle";
import GestionProductos from "../../components/organisms/GestionProductos";

const VendedorProductos = () => (
  <>
    <PageTitle subtitulo="Agrega o quita productos de tu tienda, ajusta precio y stock. Los cambios se ven al instante.">
      Mis productos
    </PageTitle>
    <GestionProductos modo="vendedor" />
  </>
);

export default VendedorProductos;
