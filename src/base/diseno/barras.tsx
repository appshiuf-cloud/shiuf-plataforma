type Dato = { etiqueta: string; valor: number; texto: string; antes?: number };

/** Barras de una semana. Con `antes`, cada día muestra al lado la semana anterior. */
export function Barras({ datos, nombre, leyenda }: { datos: Dato[]; nombre: string; leyenda?: [string, string] }) {
  const alto = Math.max(1, ...datos.flatMap((d) => [d.valor, d.antes ?? 0]));
  return (
    <figure>
      <ul className={`barras ${leyenda ? "pares" : ""}`} aria-label={nombre}>
        {datos.map((d) => (
          <li key={d.etiqueta}>
            <span className="num">{d.texto}</span>
            <div>
              {d.antes !== undefined && <i className="antes" style={{ height: `${(d.antes / alto) * 100}%` }} />}
              <i style={{ height: `${(d.valor / alto) * 100}%` }} />
            </div>
            <small>{d.etiqueta}</small>
          </li>
        ))}
      </ul>
      {leyenda && <figcaption className="leyenda"><span>{leyenda[0]}</span><span className="antes">{leyenda[1]}</span></figcaption>}
    </figure>
  );
}
