CREATE TABLE servicos (
  id TEXT PRIMARY KEY NOT NULL, nome TEXT NOT NULL, descricao TEXT NOT NULL, unidade TEXT NOT NULL,
  aceita_fracoes INTEGER NOT NULL CHECK (aceita_fracoes IN (0, 1)),
  gratuito INTEGER NOT NULL CHECK (gratuito IN (0, 1)),
  preco_centavos INTEGER NOT NULL CHECK (preco_centavos BETWEEN 0 AND 9007199254740991),
  CHECK ((preco_centavos = 0) = gratuito)
);
CREATE TABLE orcamentos (
  id TEXT PRIMARY KEY NOT NULL, confirmado_em TEXT NOT NULL,
  total_centavos INTEGER NOT NULL CHECK (total_centavos BETWEEN 0 AND 9007199254740991)
);
CREATE TABLE itens_orcamento (
  orcamento_id TEXT NOT NULL REFERENCES orcamentos(id), id TEXT NOT NULL, ordem INTEGER NOT NULL,
  quantidade TEXT NOT NULL, subtotal_centavos INTEGER NOT NULL CHECK (subtotal_centavos BETWEEN 0 AND 9007199254740991),
  unidade_assumida INTEGER NOT NULL CHECK (unidade_assumida IN (0, 1)), contexto TEXT,
  servico_id TEXT NOT NULL, nome TEXT NOT NULL, descricao TEXT NOT NULL, unidade TEXT NOT NULL,
  aceita_fracoes INTEGER NOT NULL, gratuito INTEGER NOT NULL, preco_centavos INTEGER NOT NULL,
  origens TEXT NOT NULL, PRIMARY KEY (orcamento_id, id), UNIQUE (orcamento_id, ordem)
);
PRAGMA user_version = 1;

-- Pintura já reajustada. O valor da proposta antiga continua R$ 25,00 por m².
INSERT INTO servicos VALUES ('p', 'Pintura nova', '', 'm²', 1, 0, 3000);
INSERT INTO orcamentos VALUES
  ('legado', '2026-12-12T12:00:00Z', 84750),
  ('repetido', '2026-12-12T12:00:00.125Z', 1002);
INSERT INTO itens_orcamento VALUES
  ('legado', 'a', 0, '2.5', 6250, 0, 'Cozinha', 'p', 'Pintura', '', 'm²', 1, 0, 2500,
   '[{"contexto":"Parede","snapshot":{"id":"p","nome":"Pintura","descricao":"","codigoUnidade":"m²","aceitaFracoes":true,"gratuito":false,"precoCentavos":2500}},{"contexto":"Teto","snapshot":{"id":"p","nome":"Pintura","descricao":"","codigoUnidade":"m²","aceitaFracoes":true,"gratuito":false,"precoCentavos":2500}}]'),
  ('legado', 'b', 1, '3', 13500, 1, NULL, 't', 'Instalação de tomada', '', 'un', 0, 0, 4500, '[]'),
  ('legado', 'c', 2, '10', 65000, 0, NULL, 's', 'Piso', '', 'm²', 1, 0, 6500, '[]'),
  ('repetido', 'd', 0, '0.5', 501, 0, NULL, 'x', 'Mesmo serviço', '', 'm²', 1, 0, 1001, '[]'),
  ('repetido', 'e', 1, '0.5', 501, 0, NULL, 'x', 'Mesmo serviço', '', 'm²', 1, 0, 1001, '[]');
