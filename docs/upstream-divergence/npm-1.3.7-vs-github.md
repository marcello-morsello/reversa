# npm `reversa@1.3.7` × GitHub `main` × nossa baseline

Registro de 2026-12-29, a partir da revisão independente do Claude Opus
(relatório em `reversa-triagem-opus/REVISAO-DIA-OPUS.md` fora do repo).

## O fato

| | npm 1.3.5 | npm 1.3.6 | npm 1.3.7 | GitHub `main` | branch `chore/sync-impeccable` |
|---|---|---|---|---|---|
| Publicação | 2026-10-18 | 2026-10-21 | **2026-12-07** | 2026-10-21 | 2026-12-29 |
| `gitHead` | `a04d579` | `c06f913` | **`a145ecda` (não existe no GitHub)** | `0d4e01d` (1.3.6) | `024b7560` (bump para 1.3.7) |
| Impeccable | — | 4.7.0 | 4.7.0 | 4.7.0 | **4.13.22** |

O tarball da 1.3.7 do npm (`shasum 8780b67b…`) tem:

- 9 arquivos de `lib/` mudados e o novo `lib/utils/paths.js` (funções como
  `getPackageVersion`, `tomlString`, `planUninstall`/`executeUninstall`,
  `isInsideProject`, `isSafeFolderName`, `physical`, `toPosix`,
  `installDocumentationTemplates`, `writeConfigFolders`, `customFolders`,
  `filesUnder`, `listFiles`, `isAgentId`, `_readPolicyConfig`);
- correção própria do resíduo da #26 (versão do pacote local, aviso
  `npx reversa@latest update`, corte pela versão do pacote);
- correção própria da #28 (sem `/reversa-documentation` nem `/reversa-chronicler`);
- parte do BUG-03 e o escape TOML da #53 (sem gravar versão no `config.toml`);
- **não** tem o timeout do fetch (#72) nem a recusa de downgrade com exit 1.

Hoje a branch `chore/sync-impeccable` (`024b7560`, Impeccable 4.13.22) também
sobe `package.json`/`package-lock.json` para 1.3.7. São **dois conteúdos
diferentes com o mesmo número de versão**; o npm não permite republicar 1.3.7.

## Na nossa baseline

- `main` do fork em `63335445`: `upstream/main` (`0d4e01d`) + 294 commits
  nossos, incluindo o merge de `chore/sync-impeccable` (`024b7560`) com a
  regeneração de `agents/reversa-agents-help/SKILL.md` (3 testes de catálogo
  voltaram a passar).
- O rótulo "1.3.7" do fork é o da branch do upstream, **não** é o pacote
  publicado no npm; não tratar como equivalente.
- A branch do upstream não regenera o catálogo no workflow
  `sync-impeccable.yml`; ao mesclar a v1.3.7 lá, as PRs #78, #117 e #135
  precisarão regenerar o catálogo.
- A 1.3.7 do npm já cobre #26 e #28 com outro desenho; nossas PRs #136 e #137
  continuam como propostas com testes e casos de borda próprios, sem depender
  do merge do upstream.
- O `main` do GitHub está atrás do npm desde 2026-12-07; quando o upstream
  publicar o código da 1.3.7, reavaliar as PRs abertas contra ele.

## Correção sugerida ao upstream

1. Trazer o commit `a145ecda` ao GitHub (ou, se perdido, avançar para 1.3.8) e
   nunca reutilizar 1.3.7.
2. Usar 1.3.8 na branch `chore/sync-impeccable` e reconciliar o conteúdo de
   `lib/` com o da 1.3.7 do npm antes de publicar.
3. Rodar `node scripts/gen-agents-help-catalog.mjs` e `npm test` no workflow de
   sync antes de commitar/publicar.
4. Checar no release que `gitHead` existe no GitHub e que a versão ainda não
   existe no npm.

Reportado em `sandeco/reversa#138`.
