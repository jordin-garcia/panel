import { formatearImporte, type CostoIssue } from '../logica/costos';

export function TablaCosto({ issues }: { issues: CostoIssue[] }) {
  return (
    <details className="tabla-costo">
      <summary>Ver los {issues.length} issues en una tabla</summary>
      <div role="region" aria-label="Tabla de costo por issue" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Issue</th>
              <th scope="col">Total</th>
              <th scope="col">Revisor</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((i) => (
              <tr key={i.nombre}>
                <th scope="row">{i.nombre}</th>
                <td>{formatearImporte(i.total)}</td>
                <td>{i.revisor === null ? '—' : formatearImporte(i.revisor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
