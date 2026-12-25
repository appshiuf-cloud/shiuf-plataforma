import assert from "node:assert/strict";
import { test } from "node:test";
import { FICHAS, OFICIOS, TURNOS } from "./ejemplo.ts";
import { DIAS, comoHora, libres, sePisan, turnosDe } from "./logica.ts";

test("la hora se escribe con minutos", () => {
  assert.equal(comoHora(10), "10:00");
  assert.equal(comoHora(11.5), "11:30");
});

test("un turno no se ofrece encima de otro ni pasado el cierre", () => {
  const ocupado = [{ dia: 0, hora: 10, dura: 1 }];
  const horas = libres(ocupado, 0, 1);
  assert.ok(horas.includes(9) && horas.includes(11));
  for (const h of [9.5, 10, 10.5, 16.5]) assert.ok(!horas.includes(h), String(h));
});

test("dos turnos pegados no se pisan", () => {
  assert.equal(sePisan({ dia: 1, hora: 9, dura: 1 }, { dia: 1, hora: 10, dura: 1 }), false);
  assert.equal(sePisan({ dia: 1, hora: 9, dura: 1.5 }, { dia: 1, hora: 10, dura: 1 }), true);
});

test("el feriado no tiene horarios", () => {
  assert.deepEqual(libres([], DIAS.findIndex((d) => "feriado" in d), 1), []);
});

test("los datos de ejemplo no tienen turnos pisados ni fichas sueltas", () => {
  for (const { empresaId } of OFICIOS) {
    const suyos = TURNOS.filter((t) => t.empresaId === empresaId);
    suyos.forEach((a, i) => suyos.slice(i + 1).forEach((b) => assert.equal(sePisan(a, b), false, `${a.id} y ${b.id}`)));
    for (const t of suyos) assert.ok(FICHAS.some((f) => f.id === t.fichaId && f.empresaId === empresaId), t.id);
  }
});

test("el próximo turno es de hoy en adelante", () => {
  const { proximo, ultimo } = turnosDe(TURNOS, "sofia");
  assert.equal(proximo?.id, "t9");
  assert.equal(ultimo, undefined);
});
