# Validação do Confete

Executada em 03/11/2026, Node 24, Windows e navegador integrado Chromium.

## Modelo

Onze testes Node aprovados: inícios estáveis/determinísticos e vitórias nos três contratos; três derrotas por esgotamento; meta alcançada na última jogada vence; cruzamento sem duplicação; gravidade preservando IDs/ordem e reposição; trocas inválidas inertes e bordas; renovação sem jogada disponível e após limite; cem seeds estáveis/jogáveis; records solo/assistido e saves inválidos.

Rotas de teste escolhem a maior/menor pontuação imediata entre trocas válidas usando o modelo externo; não são injeção de estado no app, adversário ótimo ou medida de diversão humana. Resultados vencedores: Chuva 1.200/3, Folia 2.060/4, Estouro 2.670/12 (pontos/jogadas). Derrotas-modelo: 300/10, 420/14, 660/18.

## Interface e export

- Três vitórias reais pela UI com movimento reduzido; Chuva também concluída inteiramente por setas/Enter. Manual manteve SOLO; Dica marcou assistência e a vitória assistida foi registrada separadamente.
- Chuva perdeu com 300 pontos em dez jogadas pela interface. Troca inválida 0↔1 deixou zero pontos/dez jogadas.
- Movimento normal: primeiro turno com quatro cascatas e oito quadros; pausa na primeira manteve 40 pontos/CASCATA 1 durante outras verificações. Escape no modal retomou e terminou exatamente em 370 pontos/nove jogadas. Reinício durante resolução permaneceu em zero/dez e tela inicial, sem atualização atrasada.
- Estouro concluído por cliques em viewport 390 × 844: 2.670 pontos/doze jogadas; sem overflow horizontal. Células ~51,8 px, Escolher e botões direcionais 44 px. Preferências e exatamente duas rodadas/duas vitórias/best2670 permaneceram após manual/reload no teste local. Isso não é teste em telefone físico.
- Preview do export: Chuva concluída com animações normais, 1.200/3. Dica informou L2 C2 ↔ L3 C2; vitória assistida e uma rodada/uma vitória/best1200 preservadas após reload.
- Build Vite concluído, npm audit sem vulnerabilidades reportadas. Sem sourcemaps, ambientes, dependências ou compilador no diretório publicado. Um único timer visual, cancelado por pausa/reinício/saída, sem RAF contínuo. Saída de voz limitada a quatro.

## Segurança e hospedagem

GitHub Pages para repositórios públicos disponível no GitHub Free: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages . Sem cartão, trial, conta adicional ou consumo faturável de API. Sem credenciais ou dados pessoais na aplicação.

Scanner, histórico, clone remoto, autoria, CI e partidas públicas serão registrados após publicação.

## Limites

Sem telefone físico, Safari, gamepad, avaliação auditiva humana ou leitor de tela integral. Seleção e dicas em texto, com anúncios da seleção desligados durante cascatas; não se promete acessibilidade universal. Blur/visibility/BFCache implementados sem prova física em todos navegadores. Resolução visual pausada retoma o quadro com novo intervalo, não um relógio competitivo. Seeds/rotas demonstram vitórias possíveis, não garantia de recuperação de qualquer jogada nem dificuldade ideal. Sem save de rodada, sincronização, ranking confiável, garantia offline/invulnerabilidade/gratuidade permanente.
