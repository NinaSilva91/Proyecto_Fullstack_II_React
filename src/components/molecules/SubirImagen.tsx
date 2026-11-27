// MOLÉCULA SubirImagen.tsx: elegir una foto desde el computador/celular, verla antes y subirla.
// - Con backend: la sube a POST /api/imagenes (S3) y devuelve la ruta para guardar en el producto.
// - Sin backend (demo): la guarda como "data URL" para poder verla igual en la tienda local.
// La ruta final se avisa con onCambio (el formulario del producto la guarda en el campo "imagen").
import { useId, useState, type ChangeEvent } from "react";
import { entorno } from "../../config/entorno";
import { LIMITE_FOTO_MB, subirImagen, TIPOS_FOTO } from "../../clients/vendedor";
import Photo from "../atoms/Photo";

interface SubirImagenProps {
  valor: string; // ruta actual (ej: "/imgs/shikku.webp" o "/api/imagenes/productos/x.jpg")
  onCambio: (ruta: string) => void;
  carpeta?: "productos" | "perfiles"; // "perfiles" = foto de perfil (cualquier persona con sesión)
  etiqueta?: string;
}

const leerComoDataUrl = (archivo: File): Promise<string> =>
  new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onload = () => resolver(String(lector.result));
    lector.onerror = () => rechazar(new Error("No pudimos leer la foto."));
    lector.readAsDataURL(archivo);
  });

const SubirImagen = ({ valor, onCambio, carpeta = "productos", etiqueta = "Foto del producto" }: SubirImagenProps) => {
  const redonda = carpeta === "perfiles";
  const id = useId();
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");

  const elegir = async (evento: ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = ""; // así puedo volver a elegir la misma foto si quiero
    if (!archivo) return;
    setError("");
    setSubiendo(true);
    try {
      if (entorno.apiUrl) {
        onCambio(await subirImagen(archivo, carpeta));
      } else {
        if (!TIPOS_FOTO.includes(archivo.type)) throw new Error("Solo se aceptan fotos JPG, PNG, WEBP o GIF.");
        if (archivo.size > LIMITE_FOTO_MB * 1024 * 1024) throw new Error(`La foto no puede pesar más de ${LIMITE_FOTO_MB} MB.`);
        onCambio(await leerComoDataUrl(archivo));
      }
    } catch (problema) {
      setError(problema instanceof Error ? problema.message : "No pudimos subir la foto.");
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <div className="mb-4">
      <span className="mb-1 block text-sm font-bold">{etiqueta}</span>
      <div className="flex items-center gap-4">
        {valor ? (
          <Photo src={valor} alt="Vista previa de la foto" className={`h-24 w-24 border-2 border-rosa-200 ${redonda ? "rounded-full" : "rounded-2xl"}`} />
        ) : (
          <div className={`grid h-24 w-24 place-content-center ${redonda ? "rounded-full" : "rounded-2xl"} border-2 border-dashed border-rosa-300 text-xs text-ciruela`}>Sin foto</div>
        )}
        <div>
          <label htmlFor={id} className={`boton inline-block cursor-pointer ${subiendo ? "opacity-60" : ""}`}>
            {subiendo ? "Subiendo foto…" : valor ? "Cambiar foto" : "Subir foto"}
          </label>
          <input
            id={id}
            type="file"
            accept={TIPOS_FOTO.join(",")}
            className="sr-only"
            disabled={subiendo}
            onChange={(e) => void elegir(e)}
            aria-label={redonda ? "Elegir foto de perfil" : "Elegir foto del producto"}
          />
          <p className="mt-1 text-xs text-ciruela">JPG, PNG, WEBP o GIF · máximo {LIMITE_FOTO_MB} MB</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
};

export default SubirImagen;
