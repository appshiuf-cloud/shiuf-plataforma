"use client";

import { useEffect, useRef, useState } from "react";
import { Boton } from "@/base/diseno/piezas.tsx";
import { Icono } from "@/base/diseno/icono.tsx";
import { useTexto } from "@/base/idioma.tsx";

function sonar(bien: boolean) {
  try {
    const audio = new AudioContext();
    const tono = audio.createOscillator();
    const volumen = audio.createGain();
    tono.frequency.value = bien ? 1320 : 260;
    volumen.gain.value = 0.06;
    tono.connect(volumen).connect(audio.destination);
    tono.start();
    tono.stop(audio.currentTime + (bien ? 0.09 : 0.25));
    tono.onended = () => void audio.close();
  } catch { /* Sin sonido, no pasa nada. */ }
  navigator.vibrate?.(bien ? 40 : [60, 40, 60]);
}

/** alLeer devuelve si el código sirvió: con eso suena bien o mal. */
type Props = { alLeer: (codigo: string) => boolean; ejemplos?: { codigo: string; nombre: string }[] };

/**
 * Tres formas de leer un código: lector USB o Bluetooth (escribe como un teclado y termina en Enter),
 * cámara en vivo, o una foto del código. La librería de lectura se baja recién al usar la cámara o la foto.
 */
export function Lector({ alLeer, ejemplos = [] }: Props) {
  const { t } = useTexto();
  const [camara, setCamara] = useState(false);
  const [aviso, setAviso] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const leer = useRef(alLeer);
  useEffect(() => { leer.current = alLeer; });

  const recibir = (codigo: string) => { setAviso(""); sonar(leer.current(codigo.trim())); };

  useEffect(() => {
    if (!camara) return;
    let cortar = () => {};
    let cancelado = false;
    let ultimo = { codigo: "", hora: 0 };
    void (async () => {
      try {
        const { BrowserMultiFormatOneDReader } = await import("@zxing/browser");
        if (cancelado) return;
        const control = await new BrowserMultiFormatOneDReader().decodeFromConstraints({ video: { facingMode: "environment" } }, video.current!, (resultado) => {
          const codigo = resultado?.getText();
          // La cámara ve el mismo código muchas veces por segundo: se cuenta uno cada segundo y medio.
          if (!codigo || (codigo === ultimo.codigo && Date.now() - ultimo.hora < 1500)) return;
          ultimo = { codigo, hora: Date.now() };
          sonar(leer.current(codigo));
        });
        if (cancelado) control.stop();
        else cortar = () => control.stop();
      } catch {
        if (cancelado) return;
        setCamara(false);
        setAviso(t("No pudimos abrir la cámara. Fijate si le diste permiso, o sacale una foto al código."));
      }
    })();
    return () => { cancelado = true; cortar(); };
  }, [camara, t]);

  async function leerFoto(archivo?: File) {
    if (!archivo) return;
    const url = URL.createObjectURL(archivo);
    try {
      const { BrowserMultiFormatOneDReader } = await import("@zxing/browser");
      recibir((await new BrowserMultiFormatOneDReader().decodeFromImageUrl(url)).getText());
    } catch {
      setAviso(t("No encontramos un código en esa foto. Probá más cerca y con buena luz."));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return (
    <div className="lector">
      {camara ? (
        <div className="lector-camara">
          <video ref={video} muted playsInline />
          <span aria-hidden="true" />
          <Boton onClick={() => setCamara(false)}>{t("Cerrar la cámara")}</Boton>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const campo = e.currentTarget.elements.namedItem("codigo") as HTMLInputElement;
            if (campo.value.trim()) recibir(campo.value);
            campo.value = "";
          }}
        >
          <Icono nombre="escaner" tamano={26} />
          <input name="codigo" autoFocus autoComplete="off" inputMode="numeric" placeholder={t("Pasá el lector o escribí el código")} aria-label={t("Código de barras")} />
          <Boton type="submit">{t("Leer")}</Boton>
        </form>
      )}
      <div className="acciones">
        {!camara && <Boton icono="camara" onClick={() => { setAviso(""); setCamara(true); }}>{t("Usar la cámara")}</Boton>}
        <label className="boton suave">
          <Icono nombre="foto" tamano={18} />{t("Leer de una foto")}
          <input type="file" accept="image/*" capture="environment" className="oculto" onChange={(e) => { void leerFoto(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </div>
      {aviso && <p className="aviso" role="alert">{aviso}</p>}
      {ejemplos.length > 0 && (
        <div className="lector-ejemplos">
          <small>{t("Sin lector a mano, simulá una lectura:")}</small>
          <div className="filtros">{ejemplos.map((x) => <button key={x.codigo} type="button" onClick={() => recibir(x.codigo)}>{x.nombre}</button>)}</div>
        </div>
      )}
    </div>
  );
}
