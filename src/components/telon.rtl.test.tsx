// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("canvas-confetti", () => {
  const confetti = Object.assign(vi.fn(), { shapeFromPath: vi.fn(() => ({})) });
  return { default: confetti };
});

import confetti from "canvas-confetti";
import Telon from "./organisms/Telon";

beforeEach(() => sessionStorage.clear());

describe("telón de la entrada", () => {
  it("se abre al tocarlo, lanza estrellitas y recuerda que ya se abrió", () => {
    render(<Telon />);
    const telon = screen.getByTestId("telon");
    expect(telon).not.toHaveClass("telon-abierto");
    fireEvent.click(screen.getByRole("button", { name: "Abrir el telón" }));
    expect(telon).toHaveClass("telon-abierto");
    expect(confetti).toHaveBeenCalled();
    expect(sessionStorage.getItem("ssm_telon_abierto")).toBe("1");
  });

  it("si ya se abrió en esta visita, no aparece", () => {
    sessionStorage.setItem("ssm_telon_abierto", "1");
    render(<Telon />);
    expect(screen.queryByTestId("telon")).toBeNull();
  });

  it("después de la animación se quita del todo", () => {
    vi.useFakeTimers();
    render(<Telon />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir el telón" }));
    act(() => vi.advanceTimersByTime(2200));
    expect(screen.queryByTestId("telon")).toBeNull();
    vi.useRealTimers();
  });
});
