# Importações parciais de recursos do upstream

Quando uma boa ideia/recurso do upstream (npm, branch ou PR) é aproveitada, ela
**não é mesclada inteira**: é reimplementada na nossa baseline por uma **PR
parcial nossa**, com escopo mínimo e teste de regressão. Este arquivo registra
a origem e o que exatamente foi importado, para dar crédito e manter a
rastreabilidade.

Regra: toda PR parcial que reimplementa ideia de origem deve apontar para este
registro (e para a origem); não copiar o pacote/PR inteiro sem avaliação.

| Origem | Ideia/recurso aproveitado | Nossa PR parcial / commit | Subconjunto importado | Descartado / observações | Testes | Status |
|---|---|---|---|---|---|---|
| npm `reversa@1.3.7` (`gitHead a145ecda`, fora do GitHub) | Confirmar com o usuário antes de migrar pastas do `state.json` para a config protegida da política | Ajuste na **PR #80** (a definir) | Pergunta explícita com padrão "não" no update; install/reinstall explícito continua sem pergunta | Não importar o `writer.js`/`update.js` inteiros da 1.3.7 | Testes da #80 + casos "não"/"sim"/reinstall | **A FAZER (prioridade 1)** |
| npm `reversa@1.3.7` | Proteger `.claude/settings.json` e `.claude/settings.local.json` no hook | PR parcial nova (a definir) | Proteção com nossa normalização (NFKC, casefold, dev/ino) e regra de caminho | Não importar o hook inteiro (1.3.7 regride entrada malformada); não adotar `~/.claude` gravável nem `physical()` | Negar Write/Edit nos dois arquivos e variantes (maiúsculas, hard link, `::$DATA`); liberar `.claude/skills/**` | **A FAZER (prioridade 2)** |
| npm `reversa@1.3.7` | Ganchos `optional: false` do forward exigem confirmação; reviewer pede consentimento antes de mandar specs ao Codex e gera `gaps.md` em todo nível | Duas PRs parciais novas (a definir) | Texto portado e conferido contra a baseline; testes estáticos | Não importar scripts forward reescritos (`state.json` reverte BUG-29), `extract_deps`, convenção n8n nem `plan.md` | Teste estático dos SKILLs do forward e do reviewer | **A FAZER (prioridade 3)** |
| npm `reversa@1.3.7` | Corte do update pela versão do pacote em execução (resíduo da #26) | **PR #136** (proposta aberta) | Versão local do pacote, aviso `npx reversa@latest update`, recusa de downgrade com exit 1, marcadores intactos | Não adotar o `uninstall`, `utils/paths.js` ou hook da 1.3.7; manter nossa versão mais forte; `config.toml` precisa de ajuste pela revisão do Opus | `tests/issue-26-update-version.test.mjs` (7 casos) | **ABERTA (ajustes)** |
| npm `reversa@1.3.7` | Remover referências penduradas a `/reversa-documentation` e `/reversa-chronicler` (#28) | **PR #137** (`26fd463f`), integrada em `0ca63471` | Mesma ideia, com teste próprio; catálogo e docs ajustados | 1.3.7 também corrige; não copiamos o pacote | `tests/skill-references.test.mjs` (4 casos) | **INTEGRADA na baseline** |
| branch `chore/sync-impeccable` (`024b7560`, v1.3.7-Impeccable 4.13.22) | Atualização vendorizada do time Impeccable | Merge `63335445` (+ regeneração do catálogo) | Arquivos de `agents/impeccable/` e bump de versão do branch | Não adotar `.reversa/documentation/`, nem o restante do diff da 1.3.7 do npm | `tests/impeccable-v137-consistency.test.mjs` (preparado em worktree, ainda não integrado) + suíte 216/218 | **IMPORTADO** |

## Critério

- **Aproveitar a ideia, não o pacote:** reimplementar sobre a nossa baseline com
  o menor diff possível e teste que falha sem a correção.
- **Registrar proveniência:** origem (npm/versão/gitHead, PR, branch/commit),
  nossa PR parcial, subconjunto importado e o que foi descartado.
- **Não depender do autor:** a PR parcial pode seguir mesmo sem o merge ou a
  publicação do fonte no GitHub.
