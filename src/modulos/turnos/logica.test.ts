import assert from "node:assert/strict";
import { test } from "node:test";
import { OFICIOS, armarMuestra } from "./ejemplo.ts";
import { cobros, comoHora, conPunto, diaDeSemana, diasConLugar, edadDe, enlaceCalendario, enlaceWhatsapp, libres, ritmoDe, semanaDe, sePisan, sumarDias, turnosDe } from "./logica.ts";

const LUNES = "2027-01-04";
const horario = { dias: [1, 2, 3, 4, 5], desde: 9, hasta: 17 };

test("la hora se escribe con minutos", () => {
  assert.equal(comoHora(10), "10:00");
  assert.equal(comoHora(11.5), "11:30");
});

test("un turno no se ofrece encima de otro ni pasado el cierre", () => {
  const horas = libres([{ fecha: LUNES, hora: 10, dura: 1 }], horario, LUNES, 1);
  assert.ok(horas.includes(9) && horas.includes(11));
  for (const h of [9.5, 10, 10.5, 16.5]) assert.ok(!horas.includes(h), String(h));
});

test("no se ofrece lo que ya pasó ni un día que no atiende", () => {
  assert.equal(libres([], horario, LUNES, 1, { fecha: LUNES, hora: 13.2 })[0], 13.5);
  assert.deepEqual(libres([], horario, LUNES, 1, { fecha: "2027-01-05", hora: 8 }), []);
  assert.deepEqual(libres([], horario, "2027-01-03", 1), []);
  assert.deepEqual(diasConLugar([], horario, 1, { fecha: "2027-01-08", hora: 20 }, 2), ["2027-01-11", "2027-01-12"]);
});

test("dos turnos pegados no se pisan", () => {
  assert.equal(sePisan({ fecha: LUNES, hora: 9, dura: 1 }, { fecha: LUNES, hora: 10, dura: 1 }), false);
  assert.equal(sePisan({ fecha: LUNES, hora: 9, dura: 1.5 }, { fecha: LUNES, hora: 10, dura: 1 }), true);
});

test("la semana va de lunes a sábado y el domingo muestra la que empieza", () => {
  assert.deepEqual(semanaDe("2027-01-02"), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
  assert.equal(semanaDe("2027-01-03")[0], LUNES);
});

test("la edad se cuenta como la de un bebé", () => {
  assert.deepEqual(edadDe("2026-12-23", LUNES), { n: 12, de: "dias" });
  assert.deepEqual(edadDe("2026-11-16", LUNES), { n: 7, de: "semanas" });
  assert.deepEqual(edadDe("2026-08-05", LUNES), { n: 4, de: "meses" });
  assert.deepEqual(edadDe("2027-02-15", LUNES), { n: 34, de: "falta" });
});

test("el ritmo de peso es la cuenta entre las dos últimas medidas", () => {
  const puntos = conPunto([{ fecha: "2026-12-21", valor: 4110 }, { fecha: "2026-12-10", valor: 3800 }], { fecha: LUNES, valor: 4580 });
  assert.deepEqual(puntos.map((p) => p.valor), [3800, 4110, 4580]);
  assert.deepEqual(ritmoDe(puntos), { cambio: 470, dias: 14, porDia: 34, desde: "2026-12-21" });
  assert.equal(ritmoDe([{ fecha: LUNES, valor: 3000 }]), undefined);
  assert.equal(conPunto(puntos, { fecha: LUNES, valor: 4600 }).length, 3);
});

test("la muestra no tiene turnos pisados, sueltos ni fuera de horario, caiga el día que caiga", () => {
  for (let i = 0; i < 7; i++) {
    const { turnos, fichas } = armarMuestra(sumarDias(LUNES, i));
    for (const o of OFICIOS) {
      const suyos = turnos.filter((t) => t.empresaId === o.empresaId);
      suyos.forEach((a, n) => suyos.slice(n + 1).forEach((b) => assert.equal(sePisan(a, b), false, `${a.id} y ${b.id}`)));
      for (const t of suyos) {
        assert.ok(fichas.some((f) => f.id === t.fichaId && f.empresaId === o.empresaId), t.id);
        assert.ok(o.dias.includes(diaDeSemana(t.fecha)) && t.hora >= o.desde && t.hora + t.dura <= o.hasta, t.id);
      }
    }
  }
});

test("el próximo turno es de hoy en adelante", () => {
  const { proximo, ultimo } = turnosDe(armarMuestra(LUNES).turnos, "lucia", LUNES);
  assert.equal(proximo?.id, "t12");
  assert.equal(ultimo?.id, "t4");
});

test("lo atendido sin pagar queda como deuda", () => {
  const { falta, deben } = cobros(armarMuestra(LUNES).turnos.filter((t) => t.empresaId === "carla"));
  assert.equal(falta, 67000);
  assert.deepEqual(deben.map((t) => t.id), ["t5", "t8"]);
});

test("WhatsApp y calendario salen con los datos del turno", () => {
  assert.match(enlaceWhatsapp("+54 9 11 2345-6789", "Hola"), /^https:\/\/wa\.me\/5491123456789\?text=Hola$/);
  assert.match(enlaceWhatsapp("011 2345 6789", "Hola"), /wa\.me\/5491123456789/);
  assert.match(enlaceWhatsapp("11 5555 0100", "Hola"), /wa\.me\/\?text/);
  assert.match(enlaceCalendario({ fecha: LUNES, hora: 9.5, dura: 1.5 }, "Turno", ""), /dates=20270104T093000\/20270104T110000/);
});
