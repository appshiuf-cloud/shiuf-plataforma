type Dato = { etiqueta: string; valor: number; texto: string };

/** Barras de una semana. La última es la de hoy y va destacada. */
export function Barras({ datos, nombre }: { datos: Dato[]; nombre: string }) {
  const alto = Math.max(1, ...datos.map((d) => d.valor));
  return (
    <ul className="barras" aria-label={nombre}>
      {datos.map((d) => (
        <li key={d.etiqueta}>
          <span className="num">{d.texto}</span>
          <i style={{ height: `${(d.valor / alto) * 100}%` }} />
          <small>{d.etiqueta}</small>
        </li>
      ))}
    </ul>
  );
}
