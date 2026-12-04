// MOLÉCULAS Graficos.tsx: gráficos de barras simples hechos con divs (sin librerías).
// La altura/ancho de cada barra es su valor dividido por el valor más alto.
import type { Barra } from "../../utils/dashboard";

interface GraficoProps {
  datos: Barra[];
  formato?: (valor: number) => string;
  titulo: string; // se usa como nombre accesible del gráfico
}

const porcentaje = (valor: number, maximo: number) => (maximo > 0 ? Math.max(2, Math.round((valor / maximo) * 100)) : 2);

// barras verticales (ej: ventas por día)
export const BarrasVerticales = ({ datos, formato = String, titulo }: GraficoProps) => {
  const maximo = Math.max(0, ...datos.map((d) => d.valor));
  return (
    <div role="img" aria-label={titulo} className="flex h-48 items-end gap-2">
      {datos.map((d) => (
        <div key={d.etiqueta} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[10px] font-bold text-ciruela">{d.valor > 0 ? formato(d.valor) : ""}</span>
          <div
            className={`w-full rounded-t-lg ${d.valor > 0 ? "bg-rosa-400" : "bg-rosa-100"}`}
            style={{ height: `${porcentaje(d.valor, maximo)}%` }}
            title={`${d.etiqueta}: ${formato(d.valor)}`}
          />
          <span className="text-[10px] text-ciruela">{d.etiqueta}</span>
        </div>
      ))}
    </div>
  );
};

// barras horizontales (ej: más vendidos, productos por categoría)
export const BarrasHorizontales = ({ datos, formato = String, titulo }: GraficoProps) => {
  const maximo = Math.max(0, ...datos.map((d) => d.valor));
  return (
    <ul aria-label={titulo} className="grid gap-2">
      {datos.map((d) => (
        <li key={d.etiqueta} className="grid grid-cols-[8rem_1fr_auto] items-center gap-2 text-sm">
          <span className="truncate font-semibold" title={d.etiqueta}>
            {d.etiqueta}
          </span>
          <span className="h-3 rounded-full bg-rosa-100">
            <span className="block h-3 rounded-full bg-rosa-400" style={{ width: `${porcentaje(d.valor, maximo)}%` }} />
          </span>
          <span className="font-bold">{formato(d.valor)}</span>
        </li>
      ))}
    </ul>
  );
};
