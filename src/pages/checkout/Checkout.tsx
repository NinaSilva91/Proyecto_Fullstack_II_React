// pages/checkout/Checkout.tsx: PAGO SIMULADO de un pedido (ruta /checkout/:id).
// La persona elige método (débito, crédito o transferencia), completa los datos y se marca el pedido como PAGADO.
// No se cobra dinero real: la tarjeta se valida (Luhn + vencimiento + CVV) y el backend guarda solo los últimos 4 dígitos.
// Sin backend (demo) el pedido "demo" se paga solo en el navegador.
import { useCallback, useState, type FormEvent } from "react";
import { Link, useParams } from "wouter";
import api, { type PedidoDetalle } from "../../clients/api";
import { ApiError } from "../../clients/http";
import { pagarPedido } from "../../clients/pedidos";
import type { MetodoPago, PedidoResponse } from "../../clients/types";
import PageTitle from "../../components/atoms/PageTitle";
import Boton from "../../components/atoms/Boton";
import Field from "../../components/molecules/Field";
import { entorno } from "../../config/entorno";
import { useDatosRemotos } from "../../hooks/useDatosRemotos";
import { formatearPrecio, textoMetodo } from "../../utils/formato";
import { formatearTarjeta, validarTarjeta, type DatosTarjeta } from "../../utils/pago";
import { leerPedidoDemo } from "../../utils/storage";

const METODOS: { valor: MetodoPago; titulo: string; detalle: string; icono: string }[] = [
  { valor: "DEBITO", titulo: "Débito", detalle: "Redcompra / débito", icono: "💳" },
  { valor: "CREDITO", titulo: "Crédito", detalle: "Visa, Mastercard…", icono: "💎" },
  { valor: "TRANSFERENCIA", titulo: "Transferencia", detalle: "Desde tu banco", icono: "🏦" },
];

const TARJETA_VACIA: DatosTarjeta = { numero: "", titular: "", vencimiento: "", cvv: "" };

const Checkout = () => {
  const { id } = useParams<{ id: string }>();
  const esDemo = !entorno.apiUrl;
  const pedidoId = Number(id);

  const cargar = useCallback(async (): Promise<PedidoDetalle | null> => {
    const mios = await api.misPedidos();
    return mios.find((p) => p.id === pedidoId) ?? null;
  }, [pedidoId]);
  const remoto = useDatosRemotos<PedidoDetalle | null>(cargar, null, "");
  const pedido: PedidoResponse | null = esDemo ? leerPedidoDemo() : remoto.datos;
  const cargando = !esDemo && remoto.cargando;

  const [metodo, setMetodo] = useState<MetodoPago>("DEBITO");
  const [tarjeta, setTarjeta] = useState<DatosTarjeta>(TARJETA_VACIA);
  const [errores, setErrores] = useState<Partial<Record<keyof DatosTarjeta, string>>>({});
  const [error, setError] = useState("");
  const [pagando, setPagando] = useState(false);
  const [pagado, setPagado] = useState<PedidoResponse | null>(null);

  const conTarjeta = metodo !== "TRANSFERENCIA";
  const cambiar = (campo: keyof DatosTarjeta) => (valor: string) =>
    setTarjeta((t) => ({ ...t, [campo]: campo === "numero" ? formatearTarjeta(valor) : valor }));

  const pagar = async (evento: FormEvent) => {
    evento.preventDefault();
    setError("");
    if (conTarjeta) {
      const nuevos = validarTarjeta(tarjeta);
      setErrores(nuevos);
      if (Object.keys(nuevos).length > 0) return;
    }
    if (!pedido) return;
    setPagando(true);
    try {
      if (esDemo) {
        const ultimos = tarjeta.numero.replace(/\D/g, "").slice(-4);
        if (conTarjeta && ultimos === "0000") throw new Error("El banco rechazó el pago (tarjeta de prueba de rechazo).");
        setPagado({
          ...pedido,
          estado: "PAGADO",
          metodoPago: metodo,
          referenciaPago: conTarjeta ? `${metodo === "DEBITO" ? "Débito" : "Crédito"} **** ${ultimos}` : `Transferencia TR-${pedido.id}`,
        });
      } else {
        setPagado(
          await pagarPedido(pedido.id, {
            metodo,
            ...(conTarjeta
              ? { numeroTarjeta: tarjeta.numero.replace(/\s/g, ""), titular: tarjeta.titular, vencimiento: tarjeta.vencimiento, cvv: tarjeta.cvv }
              : {}),
          }),
        );
      }
      setTarjeta(TARJETA_VACIA); // nunca dejo los datos de la tarjeta en pantalla
    } catch (problema) {
      setError(problema instanceof ApiError || problema instanceof Error ? problema.message : "No pudimos procesar el pago.");
    } finally {
      setPagando(false);
    }
  };

  if (cargando) return <p className="panel mx-auto max-w-xl">Cargando tu pedido…</p>;

  if (!pedido) {
    return (
      <div className="panel mx-auto max-w-xl text-center">
        <p className="mb-3">No encontramos ese pedido.</p>
        <Link href="/mis-pedidos" className="boton no-underline">
          Ver mis pedidos
        </Link>
      </div>
    );
  }

  if (pagado || pedido.estado === "PAGADO") {
    const final = pagado ?? pedido;
    return (
      <div className="mx-auto max-w-xl">
        <PageTitle>¡Pago aprobado! 💖</PageTitle>
        <div role="status" className="panel border-emerald-500 text-center">
          <p className="mb-1 text-4xl">✅</p>
          <p className="font-extrabold">Pedido #{final.id} pagado</p>
          <p>Total: {formatearPrecio(final.total)}</p>
          <p className="mb-4 text-sm">
            {textoMetodo(final.metodoPago)} {final.referenciaPago ? `· ${final.referenciaPago}` : ""}
          </p>
          <Link href="/mis-pedidos" className="boton mr-2 no-underline">
            Ver mis pedidos
          </Link>
          <Link href="/productos" className="boton-suave no-underline">
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle subtitulo="Pago de prueba: no se cobra dinero real.">Pagar pedido #{pedido.id}</PageTitle>

      <div className="panel mb-4 flex items-center justify-between">
        <span className="font-bold">Total a pagar</span>
        <span className="text-2xl font-extrabold text-rosa-500">{formatearPrecio(pedido.total)}</span>
      </div>

      <form onSubmit={(e) => void pagar(e)} className="panel" noValidate>
        <fieldset className="mb-4">
          <legend className="mb-2 font-bold">¿Cómo quieres pagar?</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {METODOS.map((m) => (
              <label
                key={m.valor}
                className={`cursor-pointer rounded-2xl border-2 p-3 text-center transition ${
                  metodo === m.valor ? "border-rosa-500 bg-rosa-100" : "border-rosa-200 hover:border-rosa-300"
                }`}
              >
                <input type="radio" name="metodo" value={m.valor} checked={metodo === m.valor}
                  onChange={() => { setMetodo(m.valor); setErrores({}); setError(""); }} className="sr-only" />
                <span className="block text-2xl">{m.icono}</span>
                <span className="block font-extrabold">{m.titulo}</span>
                <span className="block text-xs text-ciruela">{m.detalle}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {conTarjeta ? (
          <>
            <Field id="pago-numero" label="Número de tarjeta" value={tarjeta.numero} onChange={cambiar("numero")}
              error={errores.numero} placeholder="4242 4242 4242 4242" autoComplete="off" maxLength={23} />
            <Field id="pago-titular" label="Nombre del titular" value={tarjeta.titular} onChange={cambiar("titular")}
              error={errores.titular} autoComplete="off" maxLength={60} />
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Field id="pago-vencimiento" label="Vencimiento (MM/AA)" value={tarjeta.vencimiento} onChange={cambiar("vencimiento")}
                error={errores.vencimiento} placeholder="12/28" autoComplete="off" maxLength={5} />
              <Field id="pago-cvv" label="CVV" value={tarjeta.cvv} onChange={cambiar("cvv")} error={errores.cvv}
                type="password" placeholder="123" autoComplete="off" maxLength={4} />
            </div>
            <p className="mb-4 rounded-2xl bg-rosa-100 p-3 text-xs">
              🧪 <strong>Tarjetas de prueba:</strong> 4242 4242 4242 4242 → <strong>aprobada</strong> · 4111 0000 0008 0000 →
              <strong>rechazada</strong> por el "banco". Usa cualquier fecha futura y CVV 123.
            </p>
          </>
        ) : (
          <div className="mb-4 rounded-2xl bg-rosa-100 p-4 text-sm">
            <p className="mb-2 font-bold">Datos para transferir (de prueba)</p>
            <p>Banco: Banco Ficticio · Cuenta corriente 00-000-00000-0</p>
            <p>Titular: Secret Sweet Maid (demo) · Monto: {formatearPrecio(pedido.total)}</p>
            <p className="mt-2">Usa como glosa: <strong>Pedido {pedido.id}</strong></p>
          </div>
        )}

        {error && (
          <p role="alert" className="mb-3 font-semibold text-rose-700">
            {error}
          </p>
        )}

        <Boton type="submit" disabled={pagando} className="w-full">
          {pagando ? "Procesando pago…" : conTarjeta ? `Pagar ${formatearPrecio(pedido.total)}` : "Ya hice la transferencia"}
        </Boton>
      </form>
    </div>
  );
};

export default Checkout;
