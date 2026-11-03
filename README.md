# Confete

**Combine. Deixe cair. Espalhe.** Um jogo original de combinar recortes, com trocas entre vizinhas, gravidade e cascatas. Três contratos fixos para cumprir antes das jogadas acabarem.

[Jogar grátis](https://gustapaz.github.io/confete/)

![Partida concluída na demo pública](docs/public-gameplay.png)

| Contrato | Meta | Jogadas |
| --- | --- | --- |
| Chuva | 900 pontos | 10 |
| Folia | 2.000 pontos | 14 |
| Estouro | 2.600 pontos | 18 |

## Regras

Escolha uma peça e depois uma vizinha horizontal ou vertical. A troca precisa formar três ou mais iguais em linha; caso contrário, volta sem gastar jogada. Cruzamentos contam cada peça uma vez. Peças saem, as de cima caem e novas entram, podendo formar outra combinação.

Pontos: dez por peça × número da cascata, com multiplicador máximo oito. Até 32 cascatas por turno; uma sequência ainda maior renova a grade sem pontos adicionais. Grade sem troca válida também é renovada, sem gastar jogada. A meta na última jogada ainda vence; abaixo dela, a rodada termina. Não há cronômetro ou vidas.

Cinco recortes próprios com formas, cores e letras: Sol/A, Estrela/B, Losango/C, Gota/D e Trevo/E. Seeds fixas e reposição determinística: repetir o mesmo contrato e as mesmas trocas reproduz o resultado. Isso não garante vitória após qualquer sequência de decisões.

## Controles

- Clique/toque em duas vizinhas. Repetir a primeira cancela seleção; escolher uma distante troca a origem.
- Com a grade focada, setas/WASD movem foco; Enter/Espaço escolhe; Escape/P pausa; R reinicia.
- Botões direcionais e Escolher são alternativas equivalentes; sem arraste ou gamepad.
- Dica destaca uma troca, informa coordenadas e marca a rodada como assistida. Recordes separados entre solo e com dica.
- Pausa congela inclusive a resolução; retomada continua do quadro pendente. Reiniciar cancela essa sequência e abandona a tentativa sem registrar resultado.

Movimento reduzido resolve o mesmo turno imediatamente. O modo normal mostra retirada e gravidade por identidade das peças. Som procedural opcional, inicialmente desligado.

## Tecnologia e execução

Riot.js 10.1.6 + JavaScript ESM + DOM/CSS + Vite 8.3.5. Componentes .riot pré-compilados por @riotjs/compiler 10.0.5 no build, sem compilador/eval no navegador. Núcleo puro separado; peças com IDs estáveis e linha temporal com um timer cancelável. Sem Canvas, WebGL, loop permanente, fontes ou imagens remotas.

Node 24 e npm:

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

Dev na porta 4281, preview do export na 4282. CI testa, audita, constrói e publica somente dist no GitHub Pages. Assets com hash e base relativa.

## Dados e limites

Sem backend, chaves, contas, compras, cartão, faturamento ou trial. Preferências e resultados no localStorage deste navegador; rodada em andamento não é salva. Sem sincronização, placar online confiável ou garantia offline. Dados locais são alteráveis pelo próprio usuário.

Código MIT; licenças Riot/DOM bindings/util preservadas em third-party.txt. Formas, regras de pontuação, contratos, seeds e apresentação próprios. Referência genérica à família match-three, sem importar personagens, assets, níveis, interface ou identidade comercial.

[Design](docs/game-design.md) · [Assets e licenças](docs/assets.md) · [Testes e limites](docs/validation.md)
