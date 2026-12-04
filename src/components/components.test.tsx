// @vitest-environment jsdom
// pruebas de componentes (Atomic Design): átomos, moléculas, organismos y templates
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Route, Switch } from "wouter";
import { productos } from "../data/productos";
import { conSesion, renderConProviders } from "../test/renderConProviders";
import Boton from "./atoms/Boton";
import Insignia from "./atoms/Insignia";
import Mensaje from "./atoms/Mensaje";
import PageTitle from "./atoms/PageTitle";
import CantidadInput from "./molecules/CantidadInput";
import Field from "./molecules/Field";
import ProductoCard from "./molecules/ProductoCard";
import Menu from "./organisms/Menu";
import RequiereAdmin from "./templates/RequiereAdmin";
import RutaProtegida from "./templates/RutaProtegida";

describe("átomos", () => {
  it("Boton usa la variante y responde al clic", async () => {
    const onClick = vi.fn();
    render(<Boton variante="suave" onClick={onClick}>Hola</Boton>);
    const boton = screen.getByRole("button", { name: "Hola" });
    expect(boton).toHaveClass("boton-suave");
    expect(boton).toHaveAttribute("type", "button");
    await userEvent.click(boton);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("Insignia, PageTitle y Mensaje muestran su contenido", () => {
    render(
      <>
        <Insignia etiqueta="en carrito">5</Insignia>
        <PageTitle subtitulo="sub">Título</PageTitle>
        <Mensaje mensaje={{ tipo: "fallo", texto: "Revisa" }} />
      </>,
    );
    expect(screen.getByLabelText("en carrito")).toHaveTextContent("5");
    expect(screen.getByRole("heading", { name: "Título" })).toBeInTheDocument();
    expect(screen.getByText("Revisa")).toBeInTheDocument();
  });
});

describe("moléculas", () => {
  it("Field muestra la etiqueta, el error y avisa los cambios", async () => {
    const onChange = vi.fn();
    render(<Field id="c" label="Correo" value="" onChange={onChange} error="Obligatorio" />);
    await userEvent.type(screen.getByLabelText("Correo"), "a");
    expect(onChange).toHaveBeenCalledWith("a");
    expect(screen.getByText("Obligatorio")).toBeInTheDocument();
  });

  it("Field de contraseña permite mostrar el texto", async () => {
    render(<Field id="p" label="Clave" type="password" value="x" onChange={() => {}} />);
    const input = screen.getByLabelText("Clave");
    expect(input).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button"));
    expect(input).toHaveAttribute("type", "text");
  });

  it("Field como lista desplegable", () => {
    render(<Field id="s" label="Región" value="" onChange={() => {}} opciones={[{ valor: "rm", etiqueta: "RM" }]} />);
    expect(screen.getByRole("option", { name: "RM" })).toBeInTheDocument();
  });

  it("CantidadInput no deja pasar del máximo", () => {
    const onCambio = vi.fn();
    render(<CantidadInput id="q" valor={1} max={3} onCambio={onCambio} />);
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "9" } });
    expect(onCambio).toHaveBeenCalledWith(3);
  });

  it("ProductoCard agrega al carrito", async () => {
    const onAgregar = vi.fn();
    renderConProviders(<ProductoCard producto={productos[0]} onAgregar={onAgregar} />);
    await userEvent.click(screen.getByRole("button", { name: "Agregar al carrito" }));
    expect(onAgregar).toHaveBeenCalledWith(productos[0]);
    expect(screen.getByRole("button", { name: "¡Agregado!" })).toBeInTheDocument();
  });
});

describe("organismo Menu", () => {
  it("sin sesión solo ofrece iniciar sesión o registrarse (sin links de la tienda)", () => {
    renderConProviders(<Menu />);
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Nuestra Merch" })).toBeNull();
  });

  it("sin sesión solo ve lo público: Inicio, Historia y Eventos", () => {
    renderConProviders(<Menu />);
    expect(screen.getByRole("link", { name: "Inicio" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nuestra historia" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Eventos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Registrarme" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Maids" })).toBeNull();
  });

  it("cada rol ve un menú distinto: cliente, jefe/a de tienda y admin", () => {
    conSesion("Cliente");
    const { unmount } = renderConProviders(<Menu />);
    expect(screen.getByRole("link", { name: "Mis pedidos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Carrito/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Dashboard de mi tienda" })).toBeNull();
    unmount();
    conSesion("Vendedor");
    const otro = renderConProviders(<Menu />);
    expect(screen.getByRole("link", { name: "Dashboard de mi tienda" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mis productos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mis ventas" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Carrito/ })).toBeNull();
    expect(screen.getByText("Jefe/a de tienda")).toBeInTheDocument();
    expect(screen.queryByText(/Okaerinasaimase/)).toBeNull();
    otro.unmount();
    conSesion("Admin");
    renderConProviders(<Menu />);
    expect(screen.getByRole("link", { name: "Dashboard general" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Usuarios" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Mis productos" })).toBeNull();
  });

  it("con sesión Admin muestra la administración y permite cerrar sesión", async () => {
    conSesion("Admin");
    renderConProviders(<Menu />);
    expect(screen.getByText("Administración")).toBeInTheDocument();
    expect(screen.getByText("Administrador/a")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toBeInTheDocument();
  });
});

describe("templates de páginas seguras", () => {
  const app = (
    <Switch>
      <Route path="/login">Pantalla de login</Route>
      <Route path="/cuenta">
        <RutaProtegida>Contenido privado</RutaProtegida>
      </Route>
      <Route path="/admin">
        <RequiereAdmin>Mantenedores</RequiereAdmin>
      </Route>
    </Switch>
  );

  it("RutaProtegida manda al login si no hay sesión y recuerda el destino", () => {
    renderConProviders(app, { ruta: "/cuenta" });
    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("ssm_destino_login")!)).toBe("/cuenta");
  });

  it("RutaProtegida muestra la página con sesión", () => {
    conSesion();
    renderConProviders(app, { ruta: "/cuenta" });
    expect(screen.getByText("Contenido privado")).toBeInTheDocument();
  });

  it("RequiereAdmin bloquea a un cliente y deja pasar a Admin", () => {
    conSesion("Cliente");
    const { unmount } = renderConProviders(app, { ruta: "/admin" });
    expect(screen.getByText("Solo para administradoras")).toBeInTheDocument();
    unmount();
    conSesion("Admin");
    renderConProviders(app, { ruta: "/admin" });
    expect(screen.getByText("Mantenedores")).toBeInTheDocument();
  });

  it("RequiereAdmin sin sesión invita a iniciar sesión", () => {
    renderConProviders(app, { ruta: "/admin" });
    expect(screen.getByText("Zona de administración")).toBeInTheDocument();
  });
});
