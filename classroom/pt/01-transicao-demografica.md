# 01 · A transição demográfica: ler uma geração ao longo do tempo

**Nível sugerido:** últimos anos do ensino médio e educação de adultos (adaptável)  
**Duração:** 50–60 min (pode ser dividida em duas aulas de 30 min)  
**Disciplinas:** Ciências Humanas, Geografia, Matemática, Educação Cidadã  
**Pergunta orientadora:** O que muda quando acompanhamos uma mesma geração ao longo da vida em vez de olhar apenas um ano?

## Conexões curriculares

* **Ciências Humanas / Geografia:** transição demográfica, estrutura etária, leitura de fontes estatísticas e séries históricas.
* **Matemática:** proporções, intervalos, leitura de gráficos e comparação de faixas.
* **Educação Cidadã:** uso crítico de dados públicos, privacidade e comunicação responsável de números.
* **Língua Portuguesa:** explicar com palavras próprias um fenômeno a partir de evidências, distinguindo fato, estimativa e projeção.

## Objetivos de aprendizagem

Ao final da aula, cada estudante será capaz de:

1. Explicar a diferença entre uma medida de **período** e uma medida de **coorte** (acompanhar quem nasceu no mesmo ano e lugar).
2. Ler a multidão de pontos e a linha do tempo para obter o intervalo de pessoas que continuam vivas em um lugar e ano de nascimento, expresso como proporção a cada 1.000 (ou a cada 100).
3. Identificar a faixa de cobertura e os rótulos de procedência (registrado, estimado, retrocálculo, projeção) e explicar o que dizem sobre a confiança do dado.
4. Usar linguagem de proporções e diferenças, sem afirmações contrafactuais sobre pessoas falecidas.

## Links estáveis e modo projetor

Rotas de produção (estáveis):

* Rota de coorte: `/{lang}/{iso2}/{region?}/{birth_year}` — por exemplo `/pt/br/1980` ou `/es/co/1950`, e as raízes `/pt` ou `/es`.
* Painel de novidades e fontes: `/pt/novidades` e `/es/novedades`.
* Criador de cartões interativos: `/pt/widget-creator` e `/es/widget-creator`.
* **Modo projetor:** acrescente `?theme=projector` a qualquer rota, por exemplo `/pt/br/1980?theme=projector`. Usa letra grande e alto contraste, sem depender do ponteiro.

Protótipo Fase 0 (prévia para testar hoje):

* `https://ruta-astuta.github.io/survivors/?lang=pt&theme=projector`
* Parâmetros do protótipo: `lang=es|pt|en`, `c=` país (por exemplo `BR`, `CO`, `MX`), `y=` ano de nascimento, `scale=100` ou `scale=1000`. O endereço com parâmetros é mantido ao compartilhar o link.

> Escolha o ano de nascimento deslizando o controle na tela. Não escreva resultados na folha de atividades: cada grupo anota apenas o que o aplicativo calcula e exibe.

## Antes de começar: cuidado, luto e regras da seção 21+

* A ferramenta fala de quantas pessoas de uma geração continuam vivas. Avise isso no início e ofereça a cada estudante a opção de trabalhar com anos de nascimento fictícios ou de outro país, sem compartilhar o próprio ano nem local.
* Se alguém do grupo estiver vivendo um **luto**, não exponha a pessoa em público: lembre que é possível fazer uma pausa ou trabalhar em dupla com outra coorte. Tenha à mão o protocolo de acolhimento da escola.
* A seção de **pessoas notáveis (21+)** só aparece em coortes de 21 anos ou mais; inclui pessoas vivas e falecidas, **sem causa nem forma de morte**, e nunca é aberta para menores de 21. Se usar essa aba, explique a regra antes de projetá-la.
* O aplicativo não usa cookies, não exibe anúncios e não faz requisições a terceiros. As rotas de fontes e novidades abrem links externos somente com clique explícito.

## Materiais

* Computador, tablet ou projetor com navegador; uma folha de atividades ou caderno por grupo.
* Impressão deste roteiro com `classroom/print.css` para entrega em papel.
* Acesso a `https://ruta-astuta.github.io/survivors/?lang=pt&theme=projector` (ou à rota de produção, quando disponível).

## Sequência da aula

| Tempo | Momento | O que o professor faz | O que a turma faz |
| :--- | :--- | :--- | :--- |
| 0–5 min | Abertura | Apresenta a pergunta orientadora e o cuidado com luto e dados pessoais. | Escuta, tira dúvidas e decide se trabalha com dados próprios ou fictícios. |
| 5–15 min | Exploração guiada | Projeta uma coorte com `?theme=projector`. Mostra linha do tempo, multidão de pontos, legenda e o selo «Dados de …». | Observa e descreve o que representam os pontos sólidos, os de meio-tom e os esmaecidos. |
| 15–30 min | Trabalho em duplas | Acompanha cada dupla na escolha de um país e um ano, na alternância entre 100 e 1.000 pontos e no movimento da linha do tempo por duas idades diferentes. | Anota dois intervalos observados no formato «entre A e B a cada 1.000» e o ano de cada leitura. Testa a visão de tabela acessível. |
| 30–40 min | Procedência e incerteza | Pede para ler a faixa de cobertura e os rótulos de procedência; explica período versus coorte. | Classifica cada trecho observado como registrado, estimado, retrocálculo ou projeção e explica o que gera mais dúvida. |
| 40–50 min | Comparação e discussão | Abre a comparação do mesmo lugar trinta anos antes ou de dois lugares no mesmo ano. Lembra a regra de intervalos sobrepostos. | Compara intervalos, escreve uma frase de diferença com «mais a cada 1.000» e evita afirmações contrafactuais. |
| 50–60 min | Fechamento e bilhete de saída | Recolhe o bilhete de saída e resume a diferença entre contexto histórico e explicação analítica de uma curva. | Completa o bilhete de saída individualmente. |

### Nota sobre camadas históricas

Se a camada opcional de **contexto histórico** (`HistoricalHighlight`) estiver ativa, explique que são dados editoriais aprovados por pessoas revisoras para dar contexto. Eles não explicam por si sós uma queda da curva: as anotações de mortalidade (`ShockAnnotation`) são outra camada analítica, ligada a um desvio detectado e a uma explicação demográfica citada. A popularidade midiática de um fato nunca explica uma curva.

## Perguntas para discussão

1. Por que acompanhar uma geração ao longo do tempo dá uma resposta diferente de olhar apenas um ano?
2. Qual é a diferença entre um ponto sólido e um ponto de meio-tom? O que você deve dizer em voz alta se o seu intervalo for «entre A e B»?
3. Se dois intervalos se sobrepõem, é correto afirmar que um lugar «está melhor» que o outro? Por quê?
4. O que o rótulo de projeção diz sobre o futuro? Por que não devemos apresentá-la como um fato fechado?
5. Que pergunta você faria antes de compartilhar uma captura de tela desta ferramenta nas redes sociais?

## Avaliação: bilhete de saída e rubrica

**Bilhete de saída (5 min, individual):**

1. Explique com suas palavras a diferença entre coorte e período.
2. Escreva um intervalo observado hoje, com lugar, ano e rótulo de procedência, usando «entre A e B a cada 1.000».
3. Complete: «Quando os intervalos de dois lugares se sobrepõem, a comparação…».

**Rubrica (3 níveis):**

| Critério | Alcançado (3) | Em processo (2) | Inicial (1) |
| :--- | :--- | :--- | :--- |
| Leitura da coorte | Distingue coorte de período e localiza o intervalo na linha do tempo. | Distingue os conceitos com apoio do professor. | Confunde período e coorte. |
| Precisão dos dados | Cita intervalo, ano, lugar e procedência exatamente como aparecem na tela. | Cita o intervalo com um dado faltando. | Inventa ou arredonda números sem indicar. |
| Linguagem responsável | Usa proporções, evita contrafactuais e reconhece a incerteza. | Usa proporções com pequenos deslizes. | Apresenta o dado como certeza absoluta ou destino individual. |

## Extensões

* Peça a cada grupo um parágrafo de três frases para o jornal da escola, com título responsável e fonte citada.
* Se a escola usar o criador de cartões (`/pt/widget-creator`), uma dupla pode preparar uma pergunta de adivinhação para outra turma, sem incluir nomes nem recados com dados pessoais na rota.

## Impressão

Imprima esta aula com `classroom/print.css` (A4 ou Carta, sem cabeçalhos do navegador). Para projetar, use a rota com `?theme=projector` e o modo de movimento reduzido, se o sistema permitir.
