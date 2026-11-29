import assert from "node:assert/strict";
import test from "node:test";
import {
  formatJobCategory,
  formatJobSnippet,
  formatJobUpdatedLabel,
  getMatchPercentage,
} from "./jobCardView";

test("getMatchPercentage limita valores entre 0 e 100 e trata NaN", () => {
  assert.equal(getMatchPercentage(84.6), 85);
  assert.equal(getMatchPercentage(-10), 0);
  assert.equal(getMatchPercentage(140), 100);
  assert.equal(getMatchPercentage(Number.NaN), 0);
});

test("formatJobCategory formata TECNOLOGIA_GERAL e enums snake_case para rótulos legíveis", () => {
  assert.equal(formatJobCategory("TECNOLOGIA_GERAL"), "Tecnologia Geral");
  assert.equal(formatJobCategory("DADOS_BI"), "Dados Bi");
  assert.equal(formatJobCategory("Cibersegurança"), "Cibersegurança");
  assert.equal(formatJobCategory("   "), "Tecnologia");
});

test("formatJobSnippet remove HTML, decodifica entidades e normaliza espaços", () => {
  const raw = "  <p>Atuação em <b>Dados</b> &amp; BI&nbsp;&nbsp;com Python.</p>\n";
  assert.equal(formatJobSnippet(raw), "Atuação em Dados & BI com Python.");
});

test("formatJobUpdatedLabel formata datas relativas corretamente", () => {
  const now = new Date(2026, 10, 29, 12, 0, 0);
  assert.equal(formatJobUpdatedLabel(new Date(2026, 10, 29, 8, 0, 0).toISOString(), now), "Atualizada hoje");
  assert.equal(formatJobUpdatedLabel(new Date(2026, 10, 28, 22, 0, 0).toISOString(), now), "Atualizada ontem");
  assert.equal(formatJobUpdatedLabel(new Date(2026, 10, 25, 10, 0, 0).toISOString(), now), "Atualizada há 4 dias");
  assert.equal(formatJobUpdatedLabel("invalid-date", now), null);
});
