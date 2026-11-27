// ORGANISMO MaidsEscenario.tsx: las chibis de la tienda asomándose a los costados del escenario
// (solo en la entrada, antes de iniciar sesión, y solo en pantallas anchas).
const MAIDS_IZQ = ["/imgs/shikku.webp", "/imgs/fumi.webp", "/imgs/michiru.webp"];
const MAIDS_DER = ["/imgs/ritsu.webp", "/imgs/bekyuu.webp", "/imgs/aimi.webp"];

const Fila = ({ fotos, lado }: { fotos: string[]; lado: "izq" | "der" }) => (
  <div
    className={`pointer-events-none fixed bottom-0 hidden items-end xl:flex ${lado === "izq" ? "left-[7%]" : "right-[7%] flex-row-reverse"}`}
    aria-hidden="true"
  >
    {fotos.map((foto, i) => (
      <img
        key={foto}
        src={foto}
        alt=""
        className="flotar -mx-5 w-28 drop-shadow-[0_6px_10px_rgba(214,51,132,0.35)] 2xl:w-36"
        style={{ animationDelay: `${i * 0.5}s`, marginBottom: i === 1 ? "1.5rem" : 0 }}
      />
    ))}
  </div>
);

const MaidsEscenario = () => (
  <>
    <Fila fotos={MAIDS_IZQ} lado="izq" />
    <Fila fotos={MAIDS_DER} lado="der" />
  </>
);

export default MaidsEscenario;
