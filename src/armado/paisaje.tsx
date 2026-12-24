const NUBES = ["uno", "dos", "tres", "cuatro"];

/** El cielo de la web: con nubes de día y tormenta sobre los techos de noche. Se dibuja en diseno/paisaje.css. */
export function Paisaje() {
  return (
    <>
      <div className="paisaje" aria-hidden="true">
        <i className="aire" />
        {NUBES.map((n) => <i key={n} className={`nube de-dia ${n}`} />)}
        {NUBES.map((n) => <i key={n} className={`nube de-noche ${n}`} />)}
        <i className="ciudad de-noche" />
      </div>
      <i className="filo" aria-hidden="true" />
    </>
  );
}
