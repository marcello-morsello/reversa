# Divergência entre o upstream e nossa baseline hardened

Este diretório registra divergências conhecidas entre o repositório público
`sandeco/reversa` (e o pacote publicado no npm) e a baseline do nosso fork
(`marcello-morsello/reversa`). Não é changelog nem plano de release: é o
registro das diferenças que afetam a integração.

## Política

- **Não seguimos o upstream por inércia.** Pegamos o que presta, avaliamos,
  corrigimos e integramos na nossa baseline.
- O nosso `main` é `upstream/main` + nossas correções integradas (sempre à
  frente do upstream); o diferencial é a versão hardened.
- Correções novas saem de `upstream/main` ou de uma branch do upstream quando
  fizer sentido; a integração na baseline é sempre por merge commit, sem
  squash/rebase/force-push.
- Divergência encontrada no upstream é reportada com evidência e sugestão de
  correção, mas **não bloqueia** a nossa baseline.
- O que vier do upstream ou do npm passa por avaliação antes de entrar: testes,
  catálogos/gerados, conflitos e revisão independente.

## Registros

- [`npm-1.3.7-vs-github.md`](npm-1.3.7-vs-github.md) — a `reversa@1.3.7` do npm
  foi publicada de um commit que não está no GitHub e colide com a branch
  `chore/sync-impeccable`, que também usa 1.3.7.
- [`hardening-stats.md`](hardening-stats.md) — estatísticas de quanto estamos à frente e inventário dos hardenings efetuados.
- [`partial-imports.md`](partial-imports.md) — registro das boas ideias do upstream/npm reimplementadas por PRs parciais nossas (origem, subconjunto importado, descartes).
