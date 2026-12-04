// TEMPLATE RequiereRol.tsx: "portero" genérico por ROL.
// Ej: <RequiereRol roles={["Vendedor", "Admin"]}> deja pasar a vendedores y a la admin.
// Sin sesión invita a iniciar sesión; con un rol que no corresponde explica por qué no entra.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { useSesionContext } from "../../hooks/useSesionContext";
import { etiquetaRol } from "../../utils/roles";
import type { Rol } from "../../utils/storage";

interface RequiereRolProps {
  roles: Rol[];
  titulo?: string; // ej: "Zona de la dueña de la tienda"
  children: ReactNode;
}

const RequiereRol = ({ roles, titulo = "Zona restringida", children }: RequiereRolProps) => {
  const { sesion } = useSesionContext();

  if (!sesion) {
    return (
      <div role="alert" className="panel mx-auto max-w-xl text-center">
        <h2 className="mb-2 text-xl font-extrabold text-rosa-500">{titulo}</h2>
        <p className="mb-4">Necesitas iniciar sesión para entrar a esta página.</p>
        <Link href="/login" className="boton block no-underline">
          Ir al inicio de sesión
        </Link>
      </div>
    );
  }

  if (!roles.includes(sesion.rol)) {
    return (
      <div role="alert" className="panel mx-auto max-w-xl text-center">
        <h2 className="mb-2 text-xl font-extrabold text-rosa-500">{titulo}</h2>
        <p>
          Tu cuenta es de tipo <strong>{etiquetaRol(sesion.rol)}</strong>, así que no puede entrar aquí. Esta página es
          para: {roles.map(etiquetaRol).join(" o ")}.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

export default RequiereRol;
