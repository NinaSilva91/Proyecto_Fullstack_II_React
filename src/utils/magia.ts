// utils/magia.ts: los efectos "mágicos" de la entrada (telón).
//  - lluviaDeEstrellas(): estrellitas y corazones rosados con la librería canvas-confetti
//  - sonidoMagia(): un "tilín" de varita mágica hecho con la Web Audio API del navegador
//    (se genera con código, así no hace falta subir ningún archivo de audio)
// Los navegadores solo dejan sonar audio después de un clic, por eso se llama al abrir el telón.
import confetti from "canvas-confetti";

const ROSADOS = ["#ff8fb1", "#ff6b9d", "#ffc9de", "#ffffff", "#d63384"];

export const lluviaDeEstrellas = (): void => {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  try {
    const comun = { colors: ROSADOS, ticks: 220, gravity: 0.6, scalar: 1.1, disableForReducedMotion: true };
    // dos chorros desde los costados (donde se abren las cortinas) y una lluvia al centro
    void confetti({ ...comun, particleCount: 70, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, shapes: ["star"] });
    void confetti({ ...comun, particleCount: 70, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, shapes: ["star"] });
    const corazon = confetti.shapeFromPath({ path: "M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" });
    void confetti({ ...comun, particleCount: 40, spread: 120, startVelocity: 25, origin: { x: 0.5, y: 0.35 }, shapes: [corazon, "circle"] });
  } catch {
    /* sin canvas (ej: en las pruebas) no pasa nada */
  }
};

export const sonidoMagia = (): void => {
  try {
    const Contexto = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Contexto) return;
    const audio = new Contexto();
    const ahora = audio.currentTime;
    // arpegio que sube (como una varita) + un brillo agudo al final
    const notas = [1046.5, 1318.5, 1568, 2093, 2637, 3136];
    notas.forEach((frecuencia, i) => {
      const osc = audio.createOscillator();
      const volumen = audio.createGain();
      osc.type = i % 2 ? "triangle" : "sine";
      osc.frequency.value = frecuencia;
      const inicio = ahora + i * 0.07;
      volumen.gain.setValueAtTime(0, inicio);
      volumen.gain.linearRampToValueAtTime(0.12, inicio + 0.02);
      volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.9);
      osc.connect(volumen).connect(audio.destination);
      osc.start(inicio);
      osc.stop(inicio + 1);
    });
    setTimeout(() => void audio.close(), 1800);
  } catch {
    /* si el navegador no permite audio, la animación sigue igual */
  }
};
