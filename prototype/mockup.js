/* Survivors Phase 0 Disposable Prototype — Zero-dependency vanilla JS */
(function () {
  "use strict";

  const DATA = window.SURVIVORS_WPP_DATA;
  if (!DATA || !DATA.countries) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      "<p style='padding:1rem;background:#fee;color:#900'>Falta prototype/data.js. Ejecuta: python3 prototype/compute_sample.py</p>"
    );
    return;
  }

  const REF_YEAR = DATA.vintage.reference_year;
  const EST_END = DATA.vintage.estimates_end_year;
  const MIN_COMPUTED = DATA.vintage.min_computed_year;

  const I18N = {
    es: {
      locale: "es-CO",
      banner: "Prototipo de prueba — cifras nacionales calculadas de UN WPP 2024 (1950–2026), pendientes de validación externa.",
      sourcesLink: "Ver fuentes y fórmula",
      edition: "Datos a " + REF_YEAR,
      heroQ: "De todas las personas que nacieron en tu lugar el mismo año que tú, ¿cuántas siguen aquí hoy?",
      heroSub: "Elige un año de nacimiento y un lugar —escribiendo o tocando el mapa— para ver tu generación en escala humana.",
      birthYear: "Año de nacimiento",
      ageChip: (a) => `${a} años en ${REF_YEAR}`,
      placeSearch: "Escribe tu lugar de nacimiento",
      placePh: "Ej. Colombia, Brasil, Japón…",
      mapCaption: "Toca un país en el mapa (el color refleja supervivencia para el año elegido)",
      low: "Menor",
      high: "Mayor",
      themeLight: "Papel",
      themeDark: "Oscuro",
      themeProj: "Proyector",
      scale1000: "1.000 puntos",
      scale100: "100 puntos",
      subjectDot: "Punto cálido:",
      provenanceBtn: "Fuente y certeza",
      legAlive: "Siguen aquí",
      legUncertain: "Rango incierto",
      legDeparted: "Ya partieron",
      a11yTable: "Ver el resumen en tabla accesible (alternativa al gráfico)",
      thCat: "Grupo",
      thVal: (n) => `De cada ${fmt(n, "es")} nacidos`,
      timelineTitle: "Recorrido de tu generación",
      play: "Reproducir",
      pause: "Pausar",
      coverageTitle: "Cobertura de datos por año",
      stripeEst: `Estimación oficial ONU WPP 2024 (1950–${EST_END})`,
      stripeProj: `Proyección ONU (${EST_END + 1}–${REF_YEAR})`,
      stripeModel: "Modelado histórico / pendiente",
      tabCompare: "Comparar",
      tabFamily: "Vista familiar",
      tabNotables: "Memoria compartida (21+)",
      tabWidget: "Crear widget para compartir",
      pageTitle: "Seguimos aquí — Prototipo de prueba (Fase 0)",
      brandName: "Seguimos aquí",
      defaultSubject: "Tú",
      regionBarLabel: "Regiones (vista preliminar):",
      footerCredits: "Datos: UN World Population Prospects 2024 (Naciones Unidas) · Prototipo Fase 0 sin rastreadores ni envíos externos.",
      cmpStatRange: (lo, hi, scale) => `Entre ${fmt(lo, "es")} y ${fmt(hi, "es")} de cada ${fmt(scale, "es")}`,
      lastDataLabel: `Último dato (${EST_END})`,
      todayLabel: "Hoy*",
      starFootnote: `* Hoy (${REF_YEAR}): los años ${EST_END + 1}–${REF_YEAR} corresponden a proyecciones oficiales de variante media de la ONU (WPP 2024), ya que los datos observados concluyen en ${EST_END}.`,
      timelineReadout: (yr, age, lo, hi, scale) =>
        `${yr} (${age} años): entre ${fmt(lo, "es")} y ${fmt(hi, "es")} de cada ${fmt(scale, "es")}`,
      covSummary: (modYrs, estYrs, projYrs) =>
        `${modYrs > 0 ? `${modYrs} años modelados históricos · ` : ""}${estYrs} años estimados · ${projYrs} años proyectados (${EST_END + 1}–${REF_YEAR})`,
      cmpUnavailable: (place, yr) => `${place} aún no tiene datos compilados para ${yr} en este prototipo (disponible a partir de 1950; Colombia desde 1935).`,
      fbQMap: "¿Fue fácil encontrar tu lugar de nacimiento?",
      fbBtnMap: "Opinar sobre el mapa",
      fbBtnCrowd: "Opinar sobre los puntos",
      fbQTimeline: "¿Se entiende la curva y la franja de cobertura?",
      fbBtnTimeline: "Opinar sobre la línea del tiempo",
      fbQCompare: "¿Te resultó clara esta comparación?",
      fbBtnCompare: "Opinar sobre comparar",
      fbBtnFamily: "Opinar sobre vista familiar",
      fbQNotables: "¿Cómo se siente el tono de esta sección de memoria?",
      fbBtnNotables: "Opinar sobre memoria compartida",
      fbBtnWidget: "Opinar sobre el creador",
      fbBtnGeneral: "Enviar comentario general del prototipo",
      wcPreviewBtn: "Probar como destinatario",
      wcCopyLink: "Copiar enlace (#w=v1)",
      wcCopyIframe: "Copiar <iframe>",
      wcShareLbl: "Compartir directo en:",
      wcShareMail: "Correo",
      wcShareNative: "Compartir…",
      supportBtn: "Apoyar el proyecto",
      supportFooterBtn: "Apoyar / Donar al proyecto",
      supportTitle: "Apoya este proyecto abierto y sin fines de lucro",
      supportClose: "Cerrar",
      supportIntro: "Este proyecto es gratuito, sin anuncios ni rastreadores, y publica sus datos y código abiertamente. Puedes apoyarlo con una donación voluntaria o colaborando en la comunidad:",
      supportTax: "Transparencia: no cargamos scripts de pasarelas de pago en esta página. Los botones abren el servicio externo solo cuando haces clic. La deducción fiscal depende del país del patrocinador (un 501(c)(3) estadounidense aplica únicamente en Estados Unidos).",
      supCards: [
        ["GitHub Sponsors", "Aporte mensual o único sin comisiones para proyectos abiertos."],
        ["Patrocinador fiscal 501(c)(3) (en trámite)", "Cuenta pública transparente (Code for Science & Society / HCB). Deducible solo en EE. UU."],
        ["Ko-fi / Tarjeta (Stripe & PayPal)", "Donación rápida con tarjeta o PayPal (enlace definitivo en configuración previa al lanzamiento)."],
        ["Apoyo sin dinero (Datos, traducciones y pruebas)", "Comparte datos censales en CSV, revisa traducciones ES/PT/EN o prueba el prototipo."],
      ],
      copyFamLink: "Copiar enlace familiar (#f=v1)",
      cmpPlace: "Mismo año, otro país",
      cmpTime: "30 años antes",
      cmpBench: "Referencia (Japón)",
      cmpWith: "Comparar con:",
      disclosure: `Cifras nacionales de UN WPP 2024 (edición a ${REF_YEAR}). Los años ${EST_END + 1}–${REF_YEAR} son proyecciones oficiales de la ONU. «Siguen aquí» estima supervivencia biológica de la cohorte en cualquier lugar aplicando las tasas del país de origen.`,
      headlineThird: (n, place, yr, lo, hi) =>
        `De cada ${fmt(n, "es")} personas nacidas en ${place} en ${yr}, entre ${fmt(lo, "es")} y ${fmt(hi, "es")} siguen aquí en ${REF_YEAR}.`,
      headlineFirst: (n, place, yr, lo, hi) =>
        `De cada ${fmt(n, "es")} que nacimos en ${place} en ${yr}, entre ${fmt(lo, "es")} y ${fmt(hi, "es")} seguimos aquí en ${REF_YEAR}.`,
      headlinePlaceholder: (n, place, yr) =>
        `De cada ${fmt(n, "es")} personas nacidas en ${place} en ${yr}, entre A y B siguen aquí en ${REF_YEAR} (cálculo regional/pre-1950 pendiente de validación).`,
      sublineAge5: (s5, n) => `En esa misma generación, aproximadamente ${fmt(s5, "es")} de cada ${fmt(n, "es")} llegaron a cumplir 5 años.`,
      under21: "La sección de memoria compartida se muestra a partir de los 21 años para evitar listar fallecimientos infantiles o juveniles.",
      notablesPolicy: "Selección ilustrativa de prueba (revisada por personas, equilibrada en género y oficios). Muestra tanto a quienes siguen aquí como a quienes ya partieron a partir de los 21 años, sin mostrar nunca causas de muerte.",
      livingHead: "Siguen aquí contigo",
      deceasedHead: "Ya partieron (21+ años)",
      reportBtn: "Reportar",
      reportedMsg: "En el sitio final, este botón abrirá el formulario de revisión (respuesta en 7 días).",
      overlapMsg: "Las bandas de incertidumbre de ambas generaciones se superponen: no afirmamos una diferencia concluyente.",
      gapMsg: (diffLo, diffHi, n, leader) =>
        `En ${leader} siguen aquí entre ${fmt(diffLo, "es")} y ${fmt(diffHi, "es")} personas más por cada ${fmt(n, "es")} nacidas.`,
      timeProgressMsg: (diffLo, diffHi, n, yrEarlier, yrNow) =>
        `Quienes nacieron en ${yrNow} superaron los primeros años mejor: al llegar a la misma edad de infancia, entre ${fmt(diffLo, "es")} y ${fmt(diffHi, "es")} más de cada ${fmt(n, "es")} siguieron aquí frente a ${yrEarlier}.`,
      footerGrief: "Esta herramienta no predice el futuro de ninguna persona ni muestra causas de muerte. Si estás explorando el año de alguien querido que ya partió, puedes cambiar la etiqueta del punto cálido arriba.",
      unsupportedDesc: (name) => `${name} todavía no forma parte de los 10 países iniciales. Puedes votar por su incorporación, apadrinar la compilación de sus censos o aportar una tabla CSV verificable.`,
    },
    pt: {
      locale: "pt-BR",
      banner: "Protótipo de teste — dados nacionais calculados do UN WPP 2024 (1950–2026), pendentes de validação externa.",
      sourcesLink: "Ver fontes e fórmula",
      edition: "Dados de " + REF_YEAR,
      heroQ: "De todas as pessoas que nasceram no seu lugar no mesmo ano que você, quantas continuam aqui hoje?",
      heroSub: "Escolha um ano de nascimento e um lugar — escrevendo ou tocando no mapa — para ver sua geração em escala humana.",
      birthYear: "Ano de nascimento",
      ageChip: (a) => `${a} anos em ${REF_YEAR}`,
      placeSearch: "Digite seu lugar de nascimento",
      placePh: "Ex.: Brasil, Colômbia, Japão…",
      mapCaption: "Toque em um país no mapa (a cor reflete a sobrevivência para o ano escolhido)",
      low: "Menor",
      high: "Maior",
      themeLight: "Papel",
      themeDark: "Escuro",
      themeProj: "Projetor",
      scale1000: "1.000 pontos",
      scale100: "100 pontos",
      subjectDot: "Ponto quente:",
      provenanceBtn: "Fonte e certeza",
      legAlive: "Continuam aqui",
      legUncertain: "Faixa incerta",
      legDeparted: "Já partiram",
      a11yTable: "Ver resumo em tabela acessível (alternativa ao gráfico)",
      thCat: "Grupo",
      thVal: (n) => `Em cada ${fmt(n, "pt")} nascidos`,
      timelineTitle: "Trajetória da sua geração",
      play: "Reproduzir",
      pause: "Pausar",
      coverageTitle: "Cobertura de dados por ano",
      stripeEst: `Estimativa oficial ONU WPP 2024 (1950–${EST_END})`,
      stripeProj: `Projeção ONU (${EST_END + 1}–${REF_YEAR})`,
      stripeModel: "Modelado histórico / pendente",
      tabCompare: "Comparar",
      tabFamily: "Visão familiar",
      tabNotables: "Memória compartilhada (21+)",
      tabWidget: "Criar widget para compartilhar",
      pageTitle: "Seguimos aqui — Protótipo de teste (Fase 0)",
      brandName: "Seguimos aqui",
      defaultSubject: "Você",
      regionBarLabel: "Regiões (prévia):",
      footerCredits: "Dados: UN World Population Prospects 2024 (Nações Unidas) · Protótipo Fase 0 sem rastreadores ou envios externos.",
      cmpStatRange: (lo, hi, scale) => `Entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} de cada ${fmt(scale, "pt")}`,
      lastDataLabel: `Último dado (${EST_END})`,
      todayLabel: "Hoje*",
      starFootnote: `* Hoje (${REF_YEAR}): os anos de ${EST_END + 1}–${REF_YEAR} correspondem a projeções oficiais de variante média da ONU (WPP 2024), pois os dados observados encerram em ${EST_END}.`,
      timelineReadout: (yr, age, lo, hi, scale) =>
        `${yr} (${age} anos): entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} de cada ${fmt(scale, "pt")}`,
      covSummary: (modYrs, estYrs, projYrs) =>
        `${modYrs > 0 ? `${modYrs} anos modelados históricos · ` : ""}${estYrs} anos estimados · ${projYrs} anos projetados (${EST_END + 1}–${REF_YEAR})`,
      cmpUnavailable: (place, yr) => `${place} ainda não tem dados compilados para ${yr} neste protótipo (disponível a partir de 1950; Colômbia desde 1935).`,
      fbQMap: "Foi fácil encontrar seu lugar de nascimento?",
      fbBtnMap: "Opinar sobre o mapa",
      fbBtnCrowd: "Opinar sobre os pontos",
      fbQTimeline: "A curva e a faixa de cobertura ficaram claras?",
      fbBtnTimeline: "Opinar sobre a linha do tempo",
      fbQCompare: "Esta comparação foi útil?",
      fbBtnCompare: "Opinar sobre comparar",
      fbBtnFamily: "Opinar sobre visão familiar",
      fbQNotables: "Como você sentiu o tom desta seção de memória?",
      fbBtnNotables: "Opinar sobre memória",
      fbBtnWidget: "Opinar sobre o criador",
      fbBtnGeneral: "Enviar comentário geral do protótipo",
      wcPreviewBtn: "Testar como destinatário",
      wcCopyLink: "Copiar link (#w=v1)",
      wcCopyIframe: "Copiar <iframe>",
      wcShareLbl: "Compartilhar direto em:",
      wcShareMail: "E-mail",
      wcShareNative: "Compartilhar…",
      supportBtn: "Apoiar o projeto",
      supportFooterBtn: "Apoiar / Doar ao projeto",
      supportTitle: "Apoie este projeto aberto e sem fins lucrativos",
      supportClose: "Fechar",
      supportIntro: "Este projeto é gratuito, sem anúncios ou rastreadores, e publica seus dados e código abertamente. Você pode apoiar com uma doação voluntária ou colaborando na comunidade:",
      supportTax: "Transparência: não carregamos scripts de pagamento nesta página. Os botões abrem o serviço externo apenas ao clicar. A dedução fiscal depende do país do patrocinador (um 501(c)(3) dos EUA aplica-se apenas nos EUA).",
      supCards: [
        ["GitHub Sponsors", "Apoio mensal ou único sem taxas para projetos abertos."],
        ["Patrocinador fiscal 501(c)(3) (em trâmite)", "Conta pública transparente (Code for Science & Society / HCB). Dedutível apenas nos EUA."],
        ["Ko-fi / Cartão (Stripe & PayPal)", "Doação rápida com cartão ou PayPal (link definitivo em configuração antes do lançamento)."],
        ["Apoio sem dinheiro (Dados, traduções e testes)", "Compartilhe dados censitários em CSV, revise traduções ES/PT/EN ou teste o protótipo."],
      ],
      copyFamLink: "Copiar link familiar (#f=v1)",
      cmpPlace: "Mesmo ano, outro país",
      cmpTime: "30 anos antes",
      cmpBench: "Referência (Japão)",
      cmpWith: "Comparar com:",
      disclosure: `Dados nacionais do UN WPP 2024 (edição de ${REF_YEAR}). Os anos ${EST_END + 1}–${REF_YEAR} são projeções oficiais da ONU. «Continuam aqui» estima sobrevivência biológica da coorte em qualquer lugar usando taxas do país de origem.`,
      headlineThird: (n, place, yr, lo, hi) =>
        `De cada ${fmt(n, "pt")} pessoas nascidas em ${place} em ${yr}, entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} continuam aqui em ${REF_YEAR}.`,
      headlineFirst: (n, place, yr, lo, hi) =>
        `De cada ${fmt(n, "pt")} que nascemos em ${place} em ${yr}, entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} continuamos aqui em ${REF_YEAR}.`,
      headlinePlaceholder: (n, place, yr) =>
        `De cada ${fmt(n, "pt")} pessoas nascidas em ${place} em ${yr}, entre A e B continuam aqui em ${REF_YEAR} (cálculo regional/pré-1950 pendente de validação).`,
      sublineAge5: (s5, n) => `Nessa mesma geração, aproximadamente ${fmt(s5, "pt")} de cada ${fmt(n, "pt")} chegaram aos 5 anos de idade.`,
      under21: "A seção de memória compartilhada aparece a partir dos 21 anos para evitar listar mortes infantis ou juvenis.",
      notablesPolicy: "Seleção ilustrativa de teste (revisada por humanos, equilibrada em gênero e áreas). Mostra quem segue aqui e quem partiu após os 21 anos, sem nunca exibir causa da morte.",
      livingHead: "Seguem aqui com você",
      deceasedHead: "Já partiram (21+ anos)",
      reportBtn: "Reportar",
      reportedMsg: "No site final, este botão abrirá o pedido de revisão/remoção (resposta em 7 dias).",
      overlapMsg: "As faixas de incerteza se sobrepõem: não afirmamos diferença conclusiva.",
      gapMsg: (diffLo, diffHi, n, leader) =>
        `Em ${leader}, continuam aqui entre ${fmt(diffLo, "pt")} e ${fmt(diffHi, "pt")} pessoas a mais em cada ${fmt(n, "pt")} nascidas.`,
      timeProgressMsg: (diffLo, diffHi, n, yrEarlier, yrNow) =>
        `Na geração de ${yrNow}, entre ${fmt(diffLo, "pt")} e ${fmt(diffHi, "pt")} pessoas a mais em cada ${fmt(n, "pt")} superaram a infância em comparação com ${yrEarlier}.`,
      footerGrief: "Esta ferramenta não prevê o futuro de ninguém nem exibe causas de morte. Se estiver explorando o ano de alguém querido que já partiu, você pode renomear o ponto quente acima.",
      unsupportedDesc: (name) => `${name} ainda não está entre os 10 países iniciais. Você pode votar pela inclusão, apoiar a compilação censitária ou contribuir com um arquivo CSV.`,
    },
    en: {
      locale: "en-US",
      banner: "Test prototype — national figures computed from UN WPP 2024 (1950–2026), pending external validation.",
      sourcesLink: "Sources & formula",
      edition: "Data as of " + REF_YEAR,
      heroQ: "Of everyone born where and when you were, how many are still here today?",
      heroSub: "Choose a birth year and a place — by typing or tapping the map — to see your cohort at human scale.",
      birthYear: "Birth year",
      ageChip: (a) => `Age ${a} in ${REF_YEAR}`,
      placeSearch: "Type your birthplace",
      placePh: "e.g. Colombia, Brazil, Japan…",
      mapCaption: "Tap a country on the map (shading reflects cohort survival for the chosen year)",
      low: "Lower",
      high: "Higher",
      themeLight: "Paper",
      themeDark: "Dark",
      themeProj: "Projector",
      scale1000: "1,000 dots",
      scale100: "100 dots",
      subjectDot: "Warm dot:",
      provenanceBtn: "Source & certainty",
      legAlive: "Still here",
      legUncertain: "Uncertain band",
      legDeparted: "No longer here",
      a11yTable: "View accessible summary table (text alternative to chart)",
      thCat: "Group",
      thVal: (n) => `Per ${fmt(n, "en")} born`,
      timelineTitle: "Your cohort over time",
      play: "Play",
      pause: "Pause",
      coverageTitle: "Data coverage by calendar year",
      stripeEst: `Official UN WPP 2024 estimate (1950–${EST_END})`,
      stripeProj: `UN projection (${EST_END + 1}–${REF_YEAR})`,
      stripeModel: "Historical backcast / pending",
      tabCompare: "Compare",
      tabFamily: "Family view",
      tabNotables: "Shared memory (21+)",
      tabWidget: "Create shareable widget",
      pageTitle: "Still Here — Phase 0 Prototype",
      brandName: "Still Here",
      defaultSubject: "You",
      regionBarLabel: "Regions (preview):",
      footerCredits: "Data: UN World Population Prospects 2024 (United Nations) · Phase 0 prototype with zero trackers or third-party requests.",
      cmpStatRange: (lo, hi, scale) => `Between ${fmt(lo, "en")} and ${fmt(hi, "en")} of every ${fmt(scale, "en")}`,
      lastDataLabel: `Last data (${EST_END})`,
      todayLabel: "Today*",
      starFootnote: `* Today (${REF_YEAR}): years ${EST_END + 1}–${REF_YEAR} are official UN medium-variant projections (WPP 2024), as observed estimates end in ${EST_END}.`,
      timelineReadout: (yr, age, lo, hi, scale) =>
        `${yr} (age ${age}): between ${fmt(lo, "en")} and ${fmt(hi, "en")} of every ${fmt(scale, "en")}`,
      covSummary: (modYrs, estYrs, projYrs) =>
        `${modYrs > 0 ? `${modYrs} modeled historical yrs · ` : ""}${estYrs} estimated yrs · ${projYrs} projected yrs (${EST_END + 1}–${REF_YEAR})`,
      cmpUnavailable: (place, yr) => `${place} does not yet have compiled data for ${yr} in this prototype (available from 1950; Colombia from 1935).`,
      fbQMap: "Was it easy to find your birthplace?",
      fbBtnMap: "Feedback on map",
      fbBtnCrowd: "Feedback on dots",
      fbQTimeline: "Are the curve and coverage stripe clear?",
      fbBtnTimeline: "Feedback on timeline",
      fbQCompare: "Was this comparison helpful?",
      fbBtnCompare: "Feedback on compare",
      fbBtnFamily: "Feedback on family view",
      fbQNotables: "How does the tone of shared memory feel?",
      fbBtnNotables: "Feedback on memory",
      fbBtnWidget: "Feedback on creator",
      fbBtnGeneral: "Send general prototype feedback",
      wcPreviewBtn: "Preview as recipient",
      wcCopyLink: "Copy link (#w=v1)",
      wcCopyIframe: "Copy <iframe>",
      wcShareLbl: "Share directly on:",
      wcShareMail: "Email",
      wcShareNative: "Share…",
      supportBtn: "Support the project",
      supportFooterBtn: "Support / Donate to the project",
      supportTitle: "Support this open-source, non-profit project",
      supportClose: "Close",
      supportIntro: "This project is free, ad-free, tracker-free, and publishes its data and code openly. You can support it with a voluntary donation or by contributing to the community:",
      supportTax: "Transparency: we never load payment gateway scripts on this page. Buttons open the external service only when clicked. Tax deductibility depends on the fiscal sponsor's jurisdiction (a US 501(c)(3) applies in the US only).",
      supCards: [
        ["GitHub Sponsors", "Recurring or one-time zero-fee support for open-source maintainers."],
        ["501(c)(3) Fiscal Sponsor (in progress)", "Public transparent ledger (Code for Science & Society / HCB). Tax-deductible in the US only."],
        ["Ko-fi / Card (Stripe & PayPal)", "Quick card or PayPal contribution (final campaign link being configured before launch)."],
        ["Non-financial support (Data, translations & QA)", "Submit census tables in CSV, review ES/PT/EN copy, or run usability tests."],
      ],
      copyFamLink: "Copy family link (#f=v1)",
      cmpPlace: "Same year, another place",
      cmpTime: "30 years earlier",
      cmpBench: "Benchmark (Japan)",
      cmpWith: "Compare with:",
      disclosure: `National figures from UN WPP 2024 (as of ${REF_YEAR}). Years ${EST_END + 1}–${REF_YEAR} are official UN projections. "Still here" estimates biological survival anywhere using origin-country mortality rates.`,
      headlineThird: (n, place, yr, lo, hi) =>
        `Of every ${fmt(n, "en")} people born in ${place} in ${yr}, between ${fmt(lo, "en")} and ${fmt(hi, "en")} are still here in ${REF_YEAR}.`,
      headlineFirst: (n, place, yr, lo, hi) =>
        `Of every ${fmt(n, "en")} of us born in ${place} in ${yr}, between ${fmt(lo, "en")} and ${fmt(hi, "en")} are still here in ${REF_YEAR}.`,
      headlinePlaceholder: (n, place, yr) =>
        `Of every ${fmt(n, "en")} people born in ${place} in ${yr}, between A and B are still here in ${REF_YEAR} (regional / pre-1950 estimate pending validation).`,
      sublineAge5: (s5, n) => `In that same cohort, roughly ${fmt(s5, "en")} of every ${fmt(n, "en")} reached age 5.`,
      under21: "Shared memory appears at age 21+ to avoid listing childhood or youth deaths.",
      notablesPolicy: "Illustrative prototype sample (human-reviewed, balanced across gender and fields). Shows both peers still alive and those who died at 21+, never displaying cause of death.",
      livingHead: "Still here with you",
      deceasedHead: "No longer here (age 21+)",
      reportBtn: "Report",
      reportedMsg: "On the live site, this opens a 7-day review/removal request form.",
      overlapMsg: "Uncertainty ranges overlap — we do not claim a conclusive difference.",
      gapMsg: (diffLo, diffHi, n, leader) =>
        `In ${leader}, between ${fmt(diffLo, "en")} and ${fmt(diffHi, "en")} more of every ${fmt(n, "en")} born remain alive.`,
      timeProgressMsg: (diffLo, diffHi, n, yrEarlier, yrNow) =>
        `In the ${yrNow} cohort, between ${fmt(diffLo, "en")} and ${fmt(diffHi, "en")} more of every ${fmt(n, "en")} reached childhood compared with ${yrEarlier}.`,
      footerGrief: "This tool makes no individual predictions and never displays causes of death. If you are exploring the birth year of a loved one who passed away, you can relabel the warm dot above.",
      unsupportedDesc: (name) => `${name} is not yet among the initial 10 countries. You can vote to prioritize it, sponsor its census compilation, or submit a verified CSV table.`,
    },
  };

  // Copy added during the preview-polish pass (all three languages; overrides a few legacy strings).
  const I18N_EXTRA = {
    es: {
      sourcesLink: "Vista previa · UN WPP 2024",
      feedbackBtn: "Danos tu opinión",
      shareBtn: "Compartir",
      shareCopyLink: "Copiar enlace",
      shareCopied: "Enlace copiado",
      tabWidget: "Crear tarjeta para compartir",
      pageTitle: "Seguimos aquí — ¿Cuántos de tu generación siguen aquí?",
      regionBarLabel: "Regiones próximamente:",
      regionRoadmap: "Antioquia, Bogotá D.C. y Valle del Cauca (Colombia) · California, Nueva York y Texas (EE. UU.)",
      footerCredits: "Datos: UN World Population Prospects 2024 (Naciones Unidas) · Vista previa sin rastreadores ni solicitudes externas.",
      requestTitle: "Aún no hemos compilado este país",
      requestBack: "Volver a los 10 países",
      reqGithub: "Pedir este país en GitHub",
      reqCsv: "Cómo aportar datos censales (CSV)",
      searchTagCountry: "País",
      searchTagRequest: "Solicitar país",
      searchNoResults: "Sin resultados. Prueba con otro nombre.",
      variantsTitle: "Panel de pruebas",
      variantsVoice: "Voz del titular:",
      variantsVoiceThird: "3.ª persona («personas nacidas en…»)",
      variantsVoiceFirst: "1.ª plural («que nacimos en…»)",
      variantsIqr: "Mostrar rango intercuartílico de duración de vida",
      lblScrub: "Recorrer edad en la línea del tiempo",
      waEyebrow: "Vista previa al compartir en WhatsApp (maqueta)",
      wcUrlLabel: "Enlace generado (solo cliente):",
      wcCopiedLink: "Enlace copiado (el nombre y saludo solo viajan en #w=v1).",
      wcCopiedIframe: "Código <iframe> seguro (sandbox=\"allow-scripts\") copiado.",
      familyIntro: "Coloca hasta 6 personas de tu familia o círculo cercano en una sola línea del tiempo. Esta vista viaja únicamente en el fragmento del enlace (<code>#f=v1</code>): nunca se envía a un servidor, aunque cualquier persona que reciba el enlace podrá leerla.",
      famLabelPh: "Ej. Mamá, Abuela",
      famYearAria: "Año de nacimiento",
      famCountryAria: "País",
      famAddBtn: "Agregar persona",
      famRemoveAria: (name) => `Quitar ${name}`,
      famLinkSaved: (hash) => `Enlace guardado en la barra de direcciones (${hash})`,
      familySharedBanner: (list) => `Vista familiar compartida (${list}). ¿Quieres explorar también tu generación?`,
      waFamilyKicker: (brand, place, yr) => `${brand} · ${place} (${yr})`,
      waFamilyBig: (lo, hi, n) => `Entre ${fmt(lo, "es")} y ${fmt(hi, "es")} de cada ${fmt(n, "es")}`,
      waFamilyPlaceholder: "Entre A y B de cada 1.000",
      waFamilySub: (list) => `Vista familiar: ${list}`,
      waMetaDesc: "Toca para ver la línea de tiempo y comparar con tu generación.",
      wcIntro: "Crea una tarjeta interactiva para enviársela a una persona conocida (o incrustarla en un aula o artículo). Primero le pregunta su intuición sobre cuántos de su generación siguen aquí, luego revela los datos reales de la ONU y la invita a explorar o apoyar el proyecto. El nombre y saludo viajan solo en el fragmento del enlace (<code>#w=v1</code>), nunca se envían a un servidor.",
      wcLblKind: "Tipo de tarjeta",
      wcKindGuess: "Adivina cuántos de tu generación siguen aquí",
      wcKindProgress: "Adivina el progreso en 30 años (llegar a los 5 años)",
      wcLblCountry: "Lugar de nacimiento",
      wcLblYear: "Año de nacimiento",
      wcLblTo: "Nombre de tu conocido (opcional, máx. 24 caracteres)",
      wcToPh: "Ej. Carlos",
      wcLblMsg: "Saludo breve (opcional, máx. 80 caracteres)",
      wcMsgPh: "Ej. ¿Cuántos crees que siguen aquí de tu año?",
      wcPreviewEyebrow: "Vista previa de la pregunta que recibirá",
      wcPreviewHint: "El destinatario moverá un control con su estimación antes de revelar la cifra real y el botón para apoyar el proyecto.",
      wpDisclosure: "Alguien te compartió esta pregunta interactiva — el nombre y mensaje vienen solo en tu enlace, no de este sitio.",
      wpGuessLabel: "Tu estimación (de cada 1.000)",
      wpBarGuess: "Tu estimación",
      wpBarReal: "Rango real (ONU WPP 2024)",
      wpHola: "Hola",
      wpPara: "Para",
      wpSubGuess: "Mueve el control con tu intuición y luego compárala con los datos reales de la ONU (WPP 2024).",
      wpSubProgress: "Mueve el control con tu intuición antes de descubrir cómo cambió la supervivencia infantil en 30 años.",
      wpVerdictLow: (lo, hi, guess) => `Estimaste más bajo que la realidad: en realidad son entre ${fmt(lo, "es")} y ${fmt(hi, "es")} de cada 1.000 (estimaste ${fmt(guess, "es")}).`,
      wpVerdictHigh: (lo, hi, guess) => `Estimaste un poco más alto: el rango real está entre ${fmt(lo, "es")} y ${fmt(hi, "es")} de cada 1.000 (estimaste ${fmt(guess, "es")}).`,
      wpVerdictWithin: (lo, hi, guess) => `¡Muy cerca! Tu intuición (${fmt(guess, "es")}) cayó dentro del rango real: entre ${fmt(lo, "es")} y ${fmt(hi, "es")} de cada 1.000.`,
      wpNoteProgress: (e5, yrEarlier, place, n) => `Treinta años antes (${yrEarlier}), solo alrededor de ${fmt(e5, "es")} de cada ${fmt(n, "es")} llegaban a los 5 años en ${place} (UN WPP 2024).`,
      wpNoteProgressFallback: "Datos calculados a partir de UN WPP 2024 (sin decimales, con banda de incertidumbre provisional).",
      wpNoteGuess: (place, yr) => `Calculado sobre la diagonal de cohorte real de UN WPP 2024 para ${place} (${yr} → ${REF_YEAR}). Este proyecto es sin fines de lucro y de código abierto: ayúdanos a mejorarlo.`,
      dialogTitle: "Fuentes, certeza y límites de esta vista previa",
      dialogClose: "Cerrar",
      dialogBody: (v) => `<p><strong>Fuente principal:</strong> ${v.source_name}.</p>
        <p><strong>Vigencia verificada:</strong> ${v.next_un_revision_note}</p>
        <p><strong>Fórmula exacta (diagonal de Lexis):</strong> <code>S(c, a) = ∏ (1 − q(k, c + k))</code> para <code>k = 0 .. a − 1</code>.</p>
        <p><strong>Cobertura y proyecciones:</strong> Los años 1950–${EST_END} son estimaciones oficiales de la ONU; ${EST_END + 1}–${REF_YEAR} son proyecciones de variante media, señaladas en la franja bajo la línea del tiempo. Colombia incluye un retrocálculo histórico modelado para 1935–1949.</p>
        <p><strong>Bandas provisionales (Fase 0):</strong> El rango mostrado en esta vista previa es provisional para evaluar la comprensión de los puntos a medio tono; la versión 1 calibrará los márgenes contra HMD, IPUMS y <code>censobr</code>.</p>
        <p><strong>Supervivencia vs. residencia:</strong> Mide supervivencia biológica en cualquier lugar del mundo aplicando las tasas del país de origen (no descuenta emigración).</p>`,
      fbDialogTitle: "Tu opinión mejora este prototipo",
      fbClose: "Cerrar",
      fbSurfacePrefix: "Sección:",
      fbLblRole: "Perfil / edad (opcional)",
      fbLblSignal: "¿Cómo te pareció esta sección?",
      fbLblDots: "¿Qué escala de puntos prefieres?",
      fbLblComment: "Comentario (español, portugués o inglés)",
      fbCommentPh: "Cuéntanos qué te llamó la atención, qué te confundió o qué cambiarías…",
      fbLblJson: "Ver el paquete JSON exacto (cero datos personales, listo para revisión)",
      fbRoleOpts: ["Prefiero no decir", "Adulto 60+", "Adulto 40–59", "Menor de 40", "Docente", "Demógrafo / investigador", "Desarrollador / diseño"],
      fbSignalOpts: ["Muy claro / útil", "Me emocionó / generó curiosidad", "Confuso / difícil de leer", "Incómodo / tono sensible", "Error técnico o de datos", "Idea nueva"],
      fbDotsOpts: ["Sin preferencia todavía", "1.000 puntos", "100 puntos"],
      fbGithubBtn: "Enviar en GitHub (pre-llenado)",
      fbCopyBtn: "Copiar JSON (WhatsApp/correo)",
      fbSaveBtn: "Guardar y descargar .jsonl",
      fbNeedComment: "Por favor escribe un breve comentario antes de enviar.",
      fbNeedCommentCopy: "Por favor escribe un breve comentario antes de copiar.",
      fbNeedCommentSave: "Por favor escribe un breve comentario antes de guardar.",
      fbGithubOpened: "Se abrió GitHub con el reporte pre-llenado.",
      fbJsonCopied: "JSON copiado. Puedes pegarlo en WhatsApp o correo para revisión.",
      fbSaved: (n) => `Guardado (${n} nota(s) en esta sesión) y descargado en .jsonl.`,
      fbDownloadBtn: "Descargar notas de sesión (.jsonl)",
      fbSurfaces: { landing_map: "Mapa y buscador de lugar", cohort_crowd: "Multitud de puntos y rango", timeline_coverage: "Línea del tiempo y cobertura", compare: "Comparar generaciones", family_view: "Vista familiar (#f=v1)", notables: "Memoria compartida (21+)", widget_creator: "Creador de tarjetas (#w=v1)", widget_player: "Tarjeta interactiva (adivina)", general: "Comentario general" },
      notablesEmpty: "Sin registros en esta muestra reducida de vista previa para esta edad y país.",
      notablesInternational: (name) => `${name} (muestra internacional)`,
      notableLifeDeceased: (b, d, age) => `n. ${b} – f. ${d} (${age} años)`,
      notableLifeLiving: (b, age) => `n. ${b} · ${age} años`,
      placeholderSubline: "Esta vista previa solo muestra números reales calculados para los 10 países completos (1950–2025; Colombia desde 1935).",
      supportBtn: "Apoyar el proyecto",
      supportFooterBtn: "Apoyar / Colaborar con el proyecto",
      supportTitle: "Apoya este proyecto abierto y sin fines de lucro",
      supportClose: "Cerrar",
      supportIntro: "Seguimos aquí es gratuito, sin anuncios ni rastreadores, y publica sus datos y código abiertamente. Puedes apoyarlo hoy a través de estos canales verificados:",
      supportTax: "Transparencia: no aceptamos donaciones monetarias ni cargamos pasarelas de pago hasta que la cuenta fiscal verificada esté activa y publicada en el repositorio.",
      supCards: [
        ["Aportar datos censales (CSV)", "Comparte tablas oficiales de tu país o región siguiendo nuestro esquema abierto."],
        ["Traducciones, pruebas y código", "Ayuda con revisiones ES/PT/EN, pruebas con adultos mayores o desarrollo en Rust."],
        ["Alianzas y patrocinio institucional", "Escríbenos en GitHub Discussions si representas un aula, fundación o patrocinador."],
        ["Hoja de ruta sin fines de lucro", "Consulta nuestro proceso transparente para habilitar patrocinio fiscal antes de aceptar donaciones."]
      ],
      unsupportedDesc: (name) => `${name} todavía no forma parte de los 10 países iniciales. Puedes abrir una solicitud en GitHub o consultar cómo aportar datos censales verificables.`,
    },
    pt: {
      sourcesLink: "Prévia · UN WPP 2024",
      feedbackBtn: "Dê sua opinião",
      shareBtn: "Compartilhar",
      shareCopyLink: "Copiar link",
      shareCopied: "Link copiado",
      tabWidget: "Criar cartão para compartilhar",
      pageTitle: "Seguimos aqui — Quantos da sua geração continuam aqui?",
      regionBarLabel: "Regiões em breve:",
      regionRoadmap: "Antioquia, Bogotá D.C. e Valle del Cauca (Colômbia) · Califórnia, Nova York e Texas (EUA)",
      footerCredits: "Dados: UN World Population Prospects 2024 (Nações Unidas) · Prévia sem rastreadores nem solicitações externas.",
      requestTitle: "Ainda não compilamos este país",
      requestBack: "Voltar aos 10 países",
      reqGithub: "Pedir este país no GitHub",
      reqCsv: "Como contribuir dados censitários (CSV)",
      searchTagCountry: "País",
      searchTagRequest: "Solicitar país",
      searchNoResults: "Sem resultados. Tente outro nome.",
      variantsTitle: "Painel de testes",
      variantsVoice: "Voz da manchete:",
      variantsVoiceThird: "3.ª pessoa («pessoas nascidas em…»)",
      variantsVoiceFirst: "1.ª pessoa do plural («que nascemos em…»)",
      variantsIqr: "Mostrar intervalo interquartil de duração da vida",
      lblScrub: "Percorrer idade na linha do tempo",
      waEyebrow: "Prévia ao compartilhar no WhatsApp (maquete)",
      wcUrlLabel: "Link gerado (somente no cliente):",
      wcCopiedLink: "Link copiado (o nome e o cumprimento só viajam em #w=v1).",
      wcCopiedIframe: "Código <iframe> seguro (sandbox=\"allow-scripts\") copiado.",
      familyIntro: "Coloque até 6 pessoas da sua família ou círculo próximo em uma única linha do tempo. Esta visão viaja apenas no fragmento do link (<code>#f=v1</code>): nunca é enviada a um servidor, embora qualquer pessoa que receba o link possa lê-la.",
      famLabelPh: "Ex.: Mãe, Avó",
      famYearAria: "Ano de nascimento",
      famCountryAria: "País",
      famAddBtn: "Adicionar pessoa",
      famRemoveAria: (name) => `Remover ${name}`,
      famLinkSaved: (hash) => `Link salvo na barra de endereços (${hash})`,
      familySharedBanner: (list) => `Visão familiar compartilhada (${list}). Quer explorar também a sua geração?`,
      waFamilyKicker: (brand, place, yr) => `${brand} · ${place} (${yr})`,
      waFamilyBig: (lo, hi, n) => `Entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} de cada ${fmt(n, "pt")}`,
      waFamilyPlaceholder: "Entre A e B de cada 1.000",
      waFamilySub: (list) => `Visão familiar: ${list}`,
      waMetaDesc: "Toque para ver a linha do tempo e comparar com a sua geração.",
      wcIntro: "Crie um cartão interativo para enviar a uma pessoa conhecida (ou incorporar em uma aula ou artigo). Primeiro pergunta a intuição sobre quantos da sua geração continuam aqui, depois revela os dados reais da ONU e convida a explorar ou apoiar o projeto. O nome e a saudação viajam apenas no fragmento do link (<code>#w=v1</code>), nunca são enviados a um servidor.",
      wcLblKind: "Tipo de cartão",
      wcKindGuess: "Adivinhe quantos da sua geração continuam aqui",
      wcKindProgress: "Adivinhe o progresso em 30 anos (chegar aos 5 anos)",
      wcLblCountry: "Local de nascimento",
      wcLblYear: "Ano de nascimento",
      wcLblTo: "Nome da pessoa (opcional, máx. 24 caracteres)",
      wcToPh: "Ex.: Carlos",
      wcLblMsg: "Saudação curta (opcional, máx. 80 caracteres)",
      wcMsgPh: "Ex.: Quantos você acha que continuam aqui do seu ano?",
      wcPreviewEyebrow: "Prévia da pergunta que receberá",
      wcPreviewHint: "A pessoa moverá um controle com sua estimativa antes de revelar o número real e o botão para apoiar o projeto.",
      wpDisclosure: "Alguém compartilhou esta pergunta interativa com você — o nome e a mensagem vêm apenas no seu link, não deste site.",
      wpGuessLabel: "Sua estimativa (de cada 1.000)",
      wpBarGuess: "Sua estimativa",
      wpBarReal: "Faixa real (ONU WPP 2024)",
      wpHola: "Olá",
      wpPara: "Para",
      wpSubGuess: "Mova o controle com sua intuição e depois compare com os dados reais da ONU (WPP 2024).",
      wpSubProgress: "Mova o controle com sua intuição antes de descobrir como mudou a sobrevivência infantil em 30 anos.",
      wpVerdictLow: (lo, hi, guess) => `Você estimou menos do que a realidade: na verdade são entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} de cada 1.000 (você estimou ${fmt(guess, "pt")}).`,
      wpVerdictHigh: (lo, hi, guess) => `Você estimou um pouco mais alto: a faixa real está entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} de cada 1.000 (você estimou ${fmt(guess, "pt")}).`,
      wpVerdictWithin: (lo, hi, guess) => `Muito perto! Sua intuição (${fmt(guess, "pt")}) ficou dentro da faixa real: entre ${fmt(lo, "pt")} e ${fmt(hi, "pt")} de cada 1.000.`,
      wpNoteProgress: (e5, yrEarlier, place, n) => `Trinta anos antes (${yrEarlier}), apenas cerca de ${fmt(e5, "pt")} de cada ${fmt(n, "pt")} chegavam aos 5 anos em ${place} (UN WPP 2024).`,
      wpNoteProgressFallback: "Dados calculados a partir do UN WPP 2024 (sem decimais, com faixa de incerteza provisória).",
      wpNoteGuess: (place, yr) => `Calculado sobre a diagonal de coorte real do UN WPP 2024 para ${place} (${yr} → ${REF_YEAR}). Este projeto é sem fins lucrativos e de código aberto: ajude-nos a melhorá-lo.`,
      dialogTitle: "Fontes, certeza e limites desta prévia",
      dialogClose: "Fechar",
      dialogBody: (v) => `<p><strong>Fonte principal:</strong> ${v.source_name}.</p>
        <p><strong>Vigência verificada:</strong> ${v.next_un_revision_note}</p>
        <p><strong>Fórmula exata (diagonal de Lexis):</strong> <code>S(c, a) = ∏ (1 − q(k, c + k))</code> para <code>k = 0 .. a − 1</code>.</p>
        <p><strong>Cobertura e projeções:</strong> Os anos 1950–${EST_END} são estimativas oficiais da ONU; ${EST_END + 1}–${REF_YEAR} são projeções de variante média, indicadas na faixa abaixo da linha do tempo. A Colômbia inclui um retrocálculo histórico modelado para 1935–1949.</p>
        <p><strong>Faixas provisórias (Fase 0):</strong> A faixa exibida nesta prévia é provisória para avaliar a compreensão dos pontos em meio-tom; a versão 1 calibrará as margens contra HMD, IPUMS e <code>censobr</code>.</p>
        <p><strong>Sobrevivência vs. residência:</strong> Mede a sobrevivência biológica em qualquer lugar do mundo aplicando as taxas do país de origem (não desconta a emigração).</p>`,
      fbDialogTitle: "Sua opinião melhora este protótipo",
      fbClose: "Fechar",
      fbSurfacePrefix: "Seção:",
      fbLblRole: "Perfil / idade (opcional)",
      fbLblSignal: "Como foi esta seção?",
      fbLblDots: "Qual escala de pontos você prefere?",
      fbLblComment: "Comentário (espanhol, português ou inglês)",
      fbCommentPh: "Conte o que chamou sua atenção, o que confundiu ou o que mudaria…",
      fbLblJson: "Ver o pacote JSON exato (zero dados pessoais, pronto para revisão)",
      fbRoleOpts: ["Prefiro não dizer", "Adulto 60+", "Adulto 40–59", "Menor de 40", "Docente", "Demógrafo / pesquisador", "Desenvolvedor / design"],
      fbSignalOpts: ["Muito claro / útil", "Emocionou / gerou curiosidade", "Confuso / difícil de ler", "Desconfortável / tom sensível", "Erro técnico ou de dados", "Ideia nova"],
      fbDotsOpts: ["Sem preferência ainda", "1.000 pontos", "100 pontos"],
      fbGithubBtn: "Enviar no GitHub (pré-preenchido)",
      fbCopyBtn: "Copiar JSON (WhatsApp/e-mail)",
      fbSaveBtn: "Salvar e baixar .jsonl",
      fbNeedComment: "Escreva um breve comentário antes de enviar.",
      fbNeedCommentCopy: "Escreva um breve comentário antes de copiar.",
      fbNeedCommentSave: "Escreva um breve comentário antes de salvar.",
      fbGithubOpened: "O GitHub foi aberto com o relatório pré-preenchido.",
      fbJsonCopied: "JSON copiado. Você pode colá-lo no WhatsApp ou e-mail para revisão.",
      fbSaved: (n) => `Salvo (${n} nota(s) nesta sessão) e baixado em .jsonl.`,
      fbDownloadBtn: "Baixar notas da sessão (.jsonl)",
      fbSurfaces: { landing_map: "Mapa e busca de local", cohort_crowd: "Multidão de pontos e faixa", timeline_coverage: "Linha do tempo e cobertura", compare: "Comparar gerações", family_view: "Visão familiar (#f=v1)", notables: "Memória compartilhada (21+)", widget_creator: "Criador de cartões (#w=v1)", widget_player: "Cartão interativo (adivinhe)", general: "Comentário geral" },
      notablesEmpty: "Sem registros nesta amostra reduzida da prévia para esta idade e país.",
      notablesInternational: (name) => `${name} (amostra internacional)`,
      notableLifeDeceased: (b, d, age) => `n. ${b} – f. ${d} (${age} anos)`,
      notableLifeLiving: (b, age) => `n. ${b} · ${age} anos`,
      placeholderSubline: "Esta prévia mostra apenas números reais calculados para os 10 países completos (1950–2025; Colômbia desde 1935).",
      supportBtn: "Apoiar o projeto",
      supportFooterBtn: "Apoiar / Colaborar com o projeto",
      supportTitle: "Apoie este projeto aberto e sem fins lucrativos",
      supportClose: "Fechar",
      supportIntro: "Seguimos aqui é gratuito, sem anúncios nem rastreadores, e publica seus dados e código abertamente. Você pode apoiá-lo hoje por estes canais verificados:",
      supportTax: "Transparência: não aceitamos doações em dinheiro nem carregamos gateways de pagamento até que a conta fiscal verificada esteja ativa e publicada no repositório.",
      supCards: [
        ["Contribuir com dados censitários (CSV)", "Compartilhe tabelas oficiais do seu país ou região seguindo nosso esquema aberto."],
        ["Traduções, testes e código", "Ajude com revisões ES/PT/EN, testes com adultos mais velhos ou desenvolvimento em Rust."],
        ["Parcerias e patrocínio institucional", "Fale conosco no GitHub Discussions se você representa uma sala de aula, fundação ou patrocinador."],
        ["Roteiro sem fins lucrativos", "Consulte nosso processo transparente para habilitar patrocínio fiscal antes de aceitar doações."]
      ],
      unsupportedDesc: (name) => `${name} ainda não está entre os 10 países iniciais. Você pode abrir uma solicitação no GitHub ou ver como contribuir com dados censitários verificáveis.`,
    },
    en: {
      sourcesLink: "Preview · UN WPP 2024",
      feedbackBtn: "Give feedback",
      shareBtn: "Share",
      shareCopyLink: "Copy link",
      shareCopied: "Link copied",
      tabWidget: "Create a shareable card",
      pageTitle: "Still Here — How many of your generation are still here?",
      regionBarLabel: "Regions coming soon:",
      regionRoadmap: "Antioquia, Bogotá D.C. & Valle del Cauca (Colombia) · California, New York & Texas (US)",
      footerCredits: "Data: UN World Population Prospects 2024 (United Nations) · Preview with zero trackers or third-party requests.",
      requestTitle: "We haven't compiled this country yet",
      requestBack: "Back to the 10 countries",
      reqGithub: "Request this country on GitHub",
      reqCsv: "How to contribute census data (CSV)",
      searchTagCountry: "Country",
      searchTagRequest: "Request country",
      searchNoResults: "No results. Try another name.",
      variantsTitle: "Testing panel",
      variantsVoice: "Headline voice:",
      variantsVoiceThird: "Third person (“people born in…”)",
      variantsVoiceFirst: "First person plural (“we born in…”)",
      variantsIqr: "Show interquartile lifespan span",
      lblScrub: "Scrub age on the timeline",
      waEyebrow: "WhatsApp share preview (mock)",
      wcUrlLabel: "Generated link (client-side only):",
      wcCopiedLink: "Link copied (name and greeting travel only in #w=v1).",
      wcCopiedIframe: "Safe <iframe> code (sandbox=\"allow-scripts\") copied.",
      familyIntro: "Place up to 6 people from your family or close circle on a single timeline. This view travels only in the link fragment (<code>#f=v1</code>): it is never sent to a server, although anyone who receives the link can read it.",
      famLabelPh: "e.g. Mom, Grandma",
      famYearAria: "Birth year",
      famCountryAria: "Country",
      famAddBtn: "Add person",
      famRemoveAria: (name) => `Remove ${name}`,
      famLinkSaved: (hash) => `Link saved in the address bar (${hash})`,
      familySharedBanner: (list) => `Shared family view (${list}). Want to explore your own generation too?`,
      waFamilyKicker: (brand, place, yr) => `${brand} · ${place} (${yr})`,
      waFamilyBig: (lo, hi, n) => `Between ${fmt(lo, "en")} and ${fmt(hi, "en")} of every ${fmt(n, "en")}`,
      waFamilyPlaceholder: "Between A and B of every 1,000",
      waFamilySub: (list) => `Family view: ${list}`,
      waMetaDesc: "Tap to see the timeline and compare with your generation.",
      wcIntro: "Create an interactive card to send to someone you know (or embed in a classroom or article). First it asks them to guess how many of their generation are still here, then reveals the real UN data and invites them to explore or support the project. The name and greeting travel only in the link fragment (<code>#w=v1</code>), never sent to a server.",
      wcLblKind: "Card type",
      wcKindGuess: "Guess how many of your generation are still here",
      wcKindProgress: "Guess progress over 30 years (reaching age 5)",
      wcLblCountry: "Birthplace",
      wcLblYear: "Birth year",
      wcLblTo: "Recipient name (optional, max 24 characters)",
      wcToPh: "e.g. Carlos",
      wcLblMsg: "Short greeting (optional, max 80 characters)",
      wcMsgPh: "e.g. How many do you think are still here from your year?",
      wcPreviewEyebrow: "Preview of the question they will receive",
      wcPreviewHint: "The recipient will move a slider with their estimate before revealing the real figure and the support button.",
      wpDisclosure: "Someone shared this interactive question with you — the name and message come only from your link, not from this site.",
      wpGuessLabel: "Your estimate (of every 1,000)",
      wpBarGuess: "Your estimate",
      wpBarReal: "Actual range (UN WPP 2024)",
      wpHola: "Hello",
      wpPara: "For",
      wpSubGuess: "Move the slider with your intuition, then compare it with the real UN data (WPP 2024).",
      wpSubProgress: "Move the slider with your intuition before discovering how child survival changed over 30 years.",
      wpVerdictLow: (lo, hi, guess) => `You guessed lower than reality: the actual range is between ${fmt(lo, "en")} and ${fmt(hi, "en")} of every 1,000 (you guessed ${fmt(guess, "en")}).`,
      wpVerdictHigh: (lo, hi, guess) => `You guessed a little higher: the actual range is between ${fmt(lo, "en")} and ${fmt(hi, "en")} of every 1,000 (you guessed ${fmt(guess, "en")}).`,
      wpVerdictWithin: (lo, hi, guess) => `Very close! Your intuition (${fmt(guess, "en")}) fell within the actual range: between ${fmt(lo, "en")} and ${fmt(hi, "en")} of every 1,000.`,
      wpNoteProgress: (e5, yrEarlier, place, n) => `Thirty years earlier (${yrEarlier}), only about ${fmt(e5, "en")} of every ${fmt(n, "en")} reached age 5 in ${place} (UN WPP 2024).`,
      wpNoteProgressFallback: "Computed from UN WPP 2024 (no decimals, provisional uncertainty band).",
      wpNoteGuess: (place, yr) => `Computed along the real UN WPP 2024 cohort diagonal for ${place} (${yr} → ${REF_YEAR}). This project is non-profit and open source: help us improve it.`,
      dialogTitle: "Sources, certainty and limits of this preview",
      dialogClose: "Close",
      dialogBody: (v) => `<p><strong>Primary source:</strong> ${v.source_name}.</p>
        <p><strong>Verified vintage:</strong> ${v.next_un_revision_note}</p>
        <p><strong>Exact formula (Lexis diagonal):</strong> <code>S(c, a) = ∏ (1 − q(k, c + k))</code> for <code>k = 0 .. a − 1</code>.</p>
        <p><strong>Coverage and projections:</strong> Years 1950–${EST_END} are official UN estimates; ${EST_END + 1}–${REF_YEAR} are medium-variant projections, marked in the stripe beneath the timeline. Colombia includes a modeled historical backcast for 1935–1949.</p>
        <p><strong>Provisional bands (Phase 0):</strong> The range shown in this preview is provisional, to test comprehension of the half-tone dots; version 1 will calibrate margins against HMD, IPUMS and <code>censobr</code>.</p>
        <p><strong>Survival vs. residence:</strong> Measures biological survival anywhere in the world by applying origin-country rates (does not subtract emigration).</p>`,
      fbDialogTitle: "Your feedback improves this prototype",
      fbClose: "Close",
      fbSurfacePrefix: "Section:",
      fbLblRole: "Profile / age (optional)",
      fbLblSignal: "How did this section feel?",
      fbLblDots: "Which dot scale do you prefer?",
      fbLblComment: "Comment (Spanish, Portuguese or English)",
      fbCommentPh: "Tell us what caught your eye, what confused you, or what you would change…",
      fbLblJson: "View the exact JSON package (zero personal data, ready for review)",
      fbRoleOpts: ["Prefer not to say", "Adult 60+", "Adult 40–59", "Under 40", "Teacher", "Demographer / researcher", "Developer / design"],
      fbSignalOpts: ["Very clear / useful", "Moved / sparked curiosity", "Confusing / hard to read", "Uncomfortable / sensitive tone", "Technical or data error", "New idea"],
      fbDotsOpts: ["No preference yet", "1,000 dots", "100 dots"],
      fbGithubBtn: "Send on GitHub (prefilled)",
      fbCopyBtn: "Copy JSON (WhatsApp/email)",
      fbSaveBtn: "Save and download .jsonl",
      fbNeedComment: "Please write a short comment before sending.",
      fbNeedCommentCopy: "Please write a short comment before copying.",
      fbNeedCommentSave: "Please write a short comment before saving.",
      fbGithubOpened: "GitHub opened with the prefilled report.",
      fbJsonCopied: "JSON copied. You can paste it in WhatsApp or email for review.",
      fbSaved: (n) => `Saved (${n} note(s) in this session) and downloaded as .jsonl.`,
      fbDownloadBtn: "Download session notes (.jsonl)",
      fbSurfaces: { landing_map: "Map & place search", cohort_crowd: "Dot crowd & range", timeline_coverage: "Timeline & coverage", compare: "Compare generations", family_view: "Family view (#f=v1)", notables: "Shared memory (21+)", widget_creator: "Card creator (#w=v1)", widget_player: "Interactive card (guess)", general: "General comment" },
      notablesEmpty: "No entries in this small preview sample for this age and country.",
      notablesInternational: (name) => `${name} (international sample)`,
      notableLifeDeceased: (b, d, age) => `b. ${b} – d. ${d} (age ${age})`,
      notableLifeLiving: (b, age) => `b. ${b} · age ${age}`,
      placeholderSubline: "This preview only shows real computed numbers for the complete 10 countries (1950–2025; Colombia from 1935).",
      supportBtn: "Support the project",
      supportFooterBtn: "Support / Contribute to the project",
      supportTitle: "Support this open-source, non-profit project",
      supportClose: "Close",
      supportIntro: "Seguimos aquí is free, ad-free, tracker-free, and publishes its data and code openly. You can support it today through these verified channels:",
      supportTax: "Transparency: we do not accept monetary donations or load payment gateways until the verified fiscal account is active and published in the repository.",
      supCards: [
        ["Contribute census data (CSV)", "Share official tables from your country or region following our open schema."],
        ["Translations, testing and code", "Help with ES/PT/EN reviews, testing with older adults, or Rust development."],
        ["Partnerships and institutional sponsorship", "Write to us on GitHub Discussions if you represent a classroom, foundation or sponsor."],
        ["Non-profit roadmap", "See our transparent process for enabling fiscal sponsorship before accepting donations."]
      ],
      unsupportedDesc: (name) => `${name} is not yet among the initial 10 countries. You can open a request on GitHub or see how to submit verifiable census data.`,
    },
  };
  for (const lang of Object.keys(I18N)) {
    Object.assign(I18N[lang], I18N_EXTRA[lang]);
  }
  I18N.es.projectionTag = "Proyección ONU · WPP 2024";
  I18N.pt.projectionTag = "Projeção ONU · WPP 2024";
  I18N.en.projectionTag = "UN projection · WPP 2024";
  I18N.es.themeLinearAria = "Estilo Linear (SaaS oscuro)";
  I18N.es.themeShadcnAria = "Estilo shadcn/ui (zinc claro)";
  I18N.es.themeClaudeAria = "Estilo Claude (papel cálido)";
  I18N.pt.themeLinearAria = "Estilo Linear (SaaS escuro)";
  I18N.pt.themeShadcnAria = "Estilo shadcn/ui (zinc claro)";
  I18N.pt.themeClaudeAria = "Estilo Claude (papel quente)";
  I18N.en.themeLinearAria = "Linear style (dark SaaS)";
  I18N.en.themeShadcnAria = "shadcn/ui style (light zinc)";
  I18N.en.themeClaudeAria = "Claude style (warm paper)";
  I18N.es.timelineHighlightsTitle = "Contexto histórico de tu generación";
  I18N.pt.timelineHighlightsTitle = "Contexto histórico da sua geração";
  I18N.en.timelineHighlightsTitle = "Historical context of your generation";
  I18N.es.timelineHighlightsNote = "Muestra editorial piloto (Colombia y hitos globales): los acontecimientos aparecen a medida que avanza tu recorrido.";
  I18N.pt.timelineHighlightsNote = "Amostra editorial piloto (Colômbia e marcos globais): os acontecimentos aparecem conforme o seu percurso avança.";
  I18N.en.timelineHighlightsNote = "Pilot editorial sample (Colombia and global milestones): events appear as your timeline advances.";
  I18N.es.footerGatePending = "Nota metodológica: la validación del método de cohortes (Gate S) está pendiente de revisión del demógrafo tras el resultado preliminar; las bandas de incertidumbre son provisionales.";
  I18N.pt.footerGatePending = "Nota metodológica: a validação do método de coortes (Gate S) está pendente de revisão do demógrafo após o resultado preliminar; as faixas de incerteza são provisórias.";
  I18N.en.footerGatePending = "Methodological note: cohort-method validation (Gate S) is pending demographer review after the preliminary result; uncertainty bands remain provisional.";
  I18N.es.footerExperimentalNote = "Nota experimental de implementación (Spike B): la corrección cohorte-específica q_c(0–4) con nacimientos y muertes por edad de WPP 2024 está en prueba y pendiente de revisión demográfica; no se aplica a las cifras publicadas en esta vista previa.";
  I18N.pt.footerExperimentalNote = "Nota experimental de implementação (Spike B): a correção coorte-específica q_c(0–4) com nascimentos e mortes por idade da WPP 2024 está em teste e pendente de revisão demográfica; não se aplica aos números publicados nesta prévia.";
  I18N.en.footerExperimentalNote = "Experimental implementation note (Spike B): the cohort-specific q_c(0–4) correction using WPP 2024 births and age-specific deaths is under test and pending demographer review; it is not applied to figures published in this preview.";
  I18N.es.abRange = "entre A y B";
  I18N.pt.abRange = "entre A e B";
  I18N.en.abRange = "between A and B";
  Object.assign(I18N.es, {
    tabHistory: "Mapa histórico",
    historyIntro: "Explora los hechos que marcaron el contexto de tu generación. Haz clic en una categoría para plegarla o desplegarla y en un evento para leer su resumen y su fuente.",
    historyNoteCO: "Muestra editorial piloto (Colombia): 5 eventos nacionales y 2 globales con enlace a su fuente. Aún no es el catálogo validado: la selección final pasará por revisión humana según la política editorial.",
    historyNoteGlobal: "Para este país aún no hay eventos nacionales en la muestra piloto; se muestran solo eventos globales. Los eventos nacionales se añadirán con fuentes y revisión humana.",
    historyListSummary: "Ver todos los eventos como lista accesible",
    historyDetailClose: "Cerrar detalle",
    historySource: "Fuente",
    historyBeforeBirth: (yr) => `Antes de que nacieras (${yr})`,
    historyAtAge: (age, yr) => `Cuando tenías ${age} ${age === 1 ? "año" : "años"} (${yr})`,
    historyRootSub: (yr) => `Nacimiento ${yr}`,
    historyCat_health: "Salud",
    historyCat_disaster: "Desastres",
    historyCat_politics: "Política",
    historyOpen: (n) => `Ver ${n} eventos`,
    historyCollapse: "Plegar categoría",
    historyExpand: "Desplegar categoría",
    famDeathPh: "Fallecimiento (opcional)",
    famDeathAria: "Año de fallecimiento (opcional)",
    famDeathInvalid: "El año de fallecimiento debe ser un año entre el nacimiento y 2026.",
    familyEstimateNote: "En Colombia la vista familiar admite nacimientos desde 1899: 1899–1934 son estimaciones basadas en la literatura y 1935–1949 un retrocálculo modelado. La línea discontinua marca ese tramo estimado hasta 1950; desde 1950 se usan datos UN WPP 2024.",
    familyIntro: "Coloca hasta 6 personas de tu familia o círculo cercano en una sola línea del tiempo. Si quieres, añade el año de fallecimiento de cada persona. Esta vista viaja únicamente en el fragmento del enlace (<code>#f=v1</code>): nunca se envía a un servidor, aunque cualquier persona que reciba el enlace podrá leerla.",
    fbQHistory: "¿Te ayudó el mapa histórico a entender el contexto?",
    fbBtnHistory: "Opinar sobre el mapa histórico",
  });
  Object.assign(I18N.pt, {
    tabHistory: "Mapa histórico",
    historyIntro: "Explore os fatos que marcaram o contexto da sua geração. Clique em uma categoria para recolhê-la ou expandi-la e em um evento para ler o resumo e a fonte.",
    historyNoteCO: "Amostra editorial piloto (Colômbia): 5 eventos nacionais e 2 globais com link para a fonte. Ainda não é o catálogo validado: a seleção final passará por revisão humana conforme a política editorial.",
    historyNoteGlobal: "Para este país ainda não há eventos nacionais na amostra piloto; mostram-se apenas eventos globais. Os eventos nacionais serão adicionados com fontes e revisão humana.",
    historyListSummary: "Ver todos os eventos como lista acessível",
    historyDetailClose: "Fechar detalhe",
    historySource: "Fonte",
    historyBeforeBirth: (yr) => `Antes de você nascer (${yr})`,
    historyAtAge: (age, yr) => `Quando você tinha ${age} ${age === 1 ? "ano" : "anos"} (${yr})`,
    historyRootSub: (yr) => `Nascimento ${yr}`,
    historyCat_health: "Saúde",
    historyCat_disaster: "Desastres",
    historyCat_politics: "Política",
    historyOpen: (n) => `Ver ${n} eventos`,
    historyCollapse: "Recolher categoria",
    historyExpand: "Expandir categoria",
    famDeathPh: "Falecimento (opcional)",
    famDeathAria: "Ano de falecimento (opcional)",
    famDeathInvalid: "O ano de falecimento deve ser um ano entre o nascimento e 2026.",
    familyEstimateNote: "Na Colômbia, a visão familiar aceita nascimentos desde 1899: 1899–1934 são estimativas baseadas na literatura e 1935–1949 um retrocálculo modelado. A linha tracejada marca esse trecho estimado até 1950; a partir de 1950 usam-se dados UN WPP 2024.",
    familyIntro: "Coloque até 6 pessoas da sua família ou círculo próximo em uma única linha do tempo. Se quiser, adicione o ano de falecimento de cada pessoa. Esta visão viaja apenas no fragmento do link (<code>#f=v1</code>): nunca é enviada a um servidor, embora qualquer pessoa que receba o link possa lê-la.",
    fbQHistory: "O mapa histórico ajudou a entender o contexto?",
    fbBtnHistory: "Opinar sobre o mapa histórico",
  });
  Object.assign(I18N.en, {
    tabHistory: "History map",
    historyIntro: "Explore the events that shaped the context of your generation. Click a category to collapse or expand it and an event to read its summary and source.",
    historyNoteCO: "Pilot editorial sample (Colombia): 5 national and 2 global events linked to their source. This is not yet the validated catalogue: final selection will pass human review under the editorial policy.",
    historyNoteGlobal: "This country has no national events in the pilot sample yet; only global events are shown. National events will be added with sources and human review.",
    historyListSummary: "View all events as an accessible list",
    historyDetailClose: "Close detail",
    historySource: "Source",
    historyBeforeBirth: (yr) => `Before you were born (${yr})`,
    historyAtAge: (age, yr) => `When you were ${age} ${age === 1 ? "year" : "years"} old (${yr})`,
    historyRootSub: (yr) => `Born ${yr}`,
    historyCat_health: "Health",
    historyCat_disaster: "Disasters",
    historyCat_politics: "Politics",
    historyOpen: (n) => `View ${n} events`,
    historyCollapse: "Collapse category",
    historyExpand: "Expand category",
    famDeathPh: "Death year (optional)",
    famDeathAria: "Year of death (optional)",
    famDeathInvalid: "Year of death must be a year between birth and 2026.",
    familyEstimateNote: "In Colombia the family view accepts births from 1899: 1899–1934 are literature-based estimates and 1935–1949 a modeled backcast. The dashed line marks that estimated segment until 1950; from 1950 UN WPP 2024 data are used.",
    familyIntro: "Place up to 6 people from your family or close circle on a single timeline. If you like, add each person's year of death. This view travels only in the link fragment (<code>#f=v1</code>): it is never sent to a server, although anyone who receives the link can read it.",
    fbQHistory: "Did the history map help you understand the context?",
    fbBtnHistory: "Feedback on history map",
  });
  I18N.es.fbSurfaces.history_map = "Mapa histórico";
  I18N.pt.fbSurfaces.history_map = "Mapa histórico";
  I18N.en.fbSurfaces.history_map = "History map";
  I18N.es.timelinePlaceholder = "Curva pre-1950 / regional pendiente de compilación validada";
  I18N.pt.timelinePlaceholder = "Curva pré-1950 / regional pendente de compilação validada";
  I18N.en.timelinePlaceholder = "Pre-1950 / regional curve pending validated compilation";
  I18N.es.coveragePending = "Pendiente de validación regional/histórica";
  I18N.pt.coveragePending = "Pendente de validação regional/histórica";
  I18N.en.coveragePending = "Pending regional/historical validation";
  I18N.es.compareEmptyHint = "Selecciona un país completo entre 1950 y 2025 para ver comparaciones con cifras reales calculadas.";
  I18N.pt.compareEmptyHint = "Selecione um país completo entre 1950 e 2025 para ver comparações com números reais calculados.";
  I18N.en.compareEmptyHint = "Select a complete country between 1950 and 2025 to see comparisons with real computed figures.";

  function fmt(num, lang) {
    return new Intl.NumberFormat(I18N[lang].locale, { maximumFractionDigits: 0 }).format(num);
  }

  function fold(str) {
    return (str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }

  // Stylized vector map coordinates (10 supported + sample unsupported requestable countries)
  const MAP_SHAPES = [
    { iso2: "CA", supported: true, label: "CA", cx: 185, cy: 86, d: "M85,48 L275,38 L295,78 L255,108 L108,108 Z" },
    { iso2: "US", supported: true, label: "US", cx: 185, cy: 138, d: "M108,110 L262,110 L272,145 L240,168 L112,162 Z" },
    { iso2: "MX", supported: true, label: "MX", cx: 168, cy: 190, d: "M122,166 L195,172 L212,208 L178,214 L138,195 Z" },
    { iso2: "CO", supported: true, label: "CO", cx: 238, cy: 236, d: "M220,218 L254,218 L262,252 L222,255 Z" },
    { iso2: "PE", supported: false, name: "Perú / Peru", label: "PE", cx: 224, cy: 274, d: "M206,256 L240,256 L242,292 L212,290 Z" },
    { iso2: "BR", supported: true, label: "BR", cx: 288, cy: 274, d: "M256,232 L332,248 L322,308 L268,314 L245,286 Z" },
    { iso2: "CL", supported: false, name: "Chile", label: "CL", cx: 234, cy: 330, d: "M224,296 L240,296 L244,364 L228,364 Z" },
    { iso2: "AR", supported: true, label: "AR", cx: 266, cy: 332, d: "M244,298 L286,304 L276,364 L246,364 Z" },
    { iso2: "GB", supported: false, name: "Reino Unido / UK", label: "UK", cx: 405, cy: 100, d: "M394,84 L416,84 L418,116 L392,116 Z" },
    { iso2: "ES", supported: true, label: "ES", cx: 410, cy: 152, d: "M390,138 L430,138 L428,166 L390,166 Z" },
    { iso2: "FR", supported: true, label: "FR", cx: 436, cy: 122, d: "M418,108 L456,108 L454,136 L418,136 Z" },
    { iso2: "DE", supported: false, name: "Alemania / Germany", label: "DE", cx: 472, cy: 112, d: "M458,96 L488,96 L486,128 L458,128 Z" },
    { iso2: "SE", supported: true, label: "SE", cx: 486, cy: 62, d: "M472,34 L502,38 L496,90 L474,90 Z" },
    { iso2: "IT", supported: false, name: "Italia / Italy", label: "IT", cx: 476, cy: 148, d: "M462,132 L486,132 L494,166 L472,166 Z" },
    { iso2: "NG", supported: false, name: "Nigeria", label: "NG", cx: 468, cy: 226, d: "M446,210 L490,210 L490,242 L446,242 Z" },
    { iso2: "IN", supported: false, name: "India", label: "IN", cx: 616, cy: 194, d: "M590,164 L644,164 L632,226 L602,226 Z" },
    { iso2: "JP", supported: true, label: "JP", cx: 742, cy: 148, d: "M734,116 L758,124 L750,178 L724,174 Z" },
    { iso2: "AU", supported: false, name: "Australia", label: "AU", cx: 726, cy: 300, d: "M680,268 L774,270 L768,332 L684,328 Z" },
  ];

  // Sample Admin-1 preview lists (explicitly labeled uncomputed in Phase 0 -> "entre A y B")
  const ADMIN1_PREVIEW = {
    CO: ["País completo (UN WPP 2024)", "Antioquia (Fase 2)", "Bogotá D.C. (Fase 2)", "Valle del Cauca (Fase 2)"],
    US: ["Entire country (UN WPP 2024)", "California (Wave 2)", "New York (Wave 2)", "Texas (Wave 2)"],
  };

  // Curated Phase 0 illustrative sample peers (both living & deceased 21+, ZERO cause of death)
  const SAMPLE_NOTABLES = [
    { name: "Laura Restrepo", initials: "LR", field: "Escritora", country: "CO", region: "Bogotá D.C.", birth: 1950, living: true, wiki: "https://es.wikipedia.org/wiki/Laura_Restrepo" },
    { name: "Darío Gómez", initials: "DG", field: "Cantautor", country: "CO", region: "Antioquia", birth: 1951, living: false, death: 2022, age: 71, wiki: "https://es.wikipedia.org/wiki/Dar%C3%ADo_G%C3%B3mez" },
    { name: "Toto la Momposina", initials: "TM", field: "Cantante tradicional", country: "CO", region: "Bolívar", birth: 1940, living: true, wiki: "https://es.wikipedia.org/wiki/Tot%C3%B3_la_Momposina" },
    { name: "Carlos Vives", initials: "CV", field: "Músico", country: "CO", region: "Magdalena", birth: 1961, living: true, wiki: "https://es.wikipedia.org/wiki/Carlos_Vives" },
    { name: "Mariana Pajón", initials: "MP", field: "Ciclista olímpica", country: "CO", region: "Antioquia", birth: 1991, living: true, wiki: "https://es.wikipedia.org/wiki/Mariana_Paj%C3%B3n" },
    { name: "Djavan", initials: "DJ", field: "Músico", country: "BR", region: "Alagoas", birth: 1949, living: true, wiki: "https://pt.wikipedia.org/wiki/Djavan" },
    { name: "Gal Costa", initials: "GC", field: "Cantora", country: "BR", region: "Bahia", birth: 1945, living: false, death: 2022, age: 77, wiki: "https://pt.wikipedia.org/wiki/Gal_Costa" },
    { name: "Ayrton Senna", initials: "AS", field: "Piloto", country: "BR", region: "São Paulo", birth: 1960, living: false, death: 1994, age: 34, wiki: "https://pt.wikipedia.org/wiki/Ayrton_Senna" },
    { name: "Marta Vieira", initials: "MV", field: "Futebolista", country: "BR", region: "Alagoas", birth: 1986, living: true, wiki: "https://pt.wikipedia.org/wiki/Marta_(futebolista)" },
    { name: "Elena Poniatowska", initials: "EP", field: "Escritora", country: "MX", region: "CDMX", birth: 1932, living: true, wiki: "https://es.wikipedia.org/wiki/Elena_Poniatowska" },
    { name: "Juan Gabriel", initials: "JG", field: "Cantautor", country: "MX", region: "Michoacán", birth: 1950, living: false, death: 2016, age: 66, wiki: "https://es.wikipedia.org/wiki/Juan_Gabriel" },
    { name: "Natalia Lafourcade", initials: "NL", field: "Cantautora", country: "MX", region: "CDMX", birth: 1984, living: true, wiki: "https://es.wikipedia.org/wiki/Natalia_Lafourcade" },
    { name: "Pedro Almodóvar", initials: "PA", field: "Cineasta", country: "ES", region: "Castilla-La Mancha", birth: 1949, living: true, wiki: "https://es.wikipedia.org/wiki/Pedro_Almod%C3%B3var" },
    { name: "Almudena Grandes", initials: "AG", field: "Escritora", country: "ES", region: "Madrid", birth: 1960, living: false, death: 2021, age: 61, wiki: "https://es.wikipedia.org/wiki/Almudena_Grandes" },
    { name: "Haruki Murakami", initials: "HM", field: "Novelist", country: "JP", region: "Kyoto", birth: 1949, living: true, wiki: "https://en.wikipedia.org/wiki/Haruki_Murakami" },
    { name: "Ryuichi Sakamoto", initials: "RS", field: "Composer", country: "JP", region: "Tokyo", birth: 1952, living: false, death: 2023, age: 71, wiki: "https://en.wikipedia.org/wiki/Ryuichi_Sakamoto" },
    { name: "Stevie Wonder", initials: "SW", field: "Musician", country: "US", region: "Michigan", birth: 1950, living: true, wiki: "https://en.wikipedia.org/wiki/Stevie_Wonder" },
    { name: "Sally Ride", initials: "SR", field: "Astronaut & physicist", country: "US", region: "California", birth: 1951, living: false, death: 2012, age: 61, wiki: "https://en.wikipedia.org/wiki/Sally_Ride" },
    { name: "Agnetha Fältskog", initials: "AF", field: "Singer", country: "SE", region: "Jönköping", birth: 1950, living: true, wiki: "https://en.wikipedia.org/wiki/Agnetha_F%C3%A4ltskog" },
    { name: "Charly García", initials: "CG", field: "Músico", country: "AR", region: "Buenos Aires", birth: 1951, living: true, wiki: "https://es.wikipedia.org/wiki/Charly_Garc%C3%ADa" },
    { name: "Mercedes Sosa", initials: "MS", field: "Cantante", country: "AR", region: "Tucumán", birth: 1935, living: false, death: 2009, age: 74, wiki: "https://es.wikipedia.org/wiki/Mercedes_Sosa" },
  ];

  // Sourced historical shocks (health & demographic citations only)
  const SHOCKS = [
    { year: 1960, label_es: "Expansión vacunas e higiene (1950–75 · ONU/OMS)", label_pt: "Expansão de vacinas e saneamento (1950–75 · ONU/OMS)", label_en: "Vaccines & sanitation expansion (1950–75 · UN/WHO)" },
    { year: 2020, label_es: "Pandemia COVID-19 (2020–21 · OMS/WPP)", label_pt: "Pandemia de COVID-19 (2020–21 · OMS/WPP)", label_en: "COVID-19 pandemic (2020–21 · WHO/WPP)" },
  ];

  // Pilot editorial sample for the history mind map (sourced; pending human editorial policy review).
  const HISTORY_CATEGORY_ORDER = ["health", "disaster", "politics"];
  const HISTORY_EVENTS_GLOBAL = [
    { id: "global-1960-immunization", year: 1960, category: "health",
      title: { es: "Expansión de vacunas e higiene (1950–1975)", pt: "Expansão de vacinas e saneamento (1950–1975)", en: "Vaccines and sanitation expansion (1950–1975)" },
      summary: { es: "Ampliación de programas de vacunación, agua potable y saneamiento durante el siglo XX.", pt: "Ampliação de programas de vacinação, água potável e saneamento no século XX.", en: "Expansion of vaccination, safe water and sanitation programmes during the 20th century." },
      source: { label: "OMS / WHO", urls: { es: "https://www.who.int/health-topics/vaccines-and-immunization", pt: "https://www.who.int/health-topics/vaccines-and-immunization", en: "https://www.who.int/health-topics/vaccines-and-immunization" } } },
    { id: "global-2020-covid", year: 2020, category: "health",
      title: { es: "Pandemia de COVID-19", pt: "Pandemia de COVID-19", en: "COVID-19 pandemic" },
      summary: { es: "La OMS declaró la pandemia mundial de COVID-19 en marzo de 2020; los países adoptaron medidas sanitarias extraordinarias.", pt: "A OMS declarou a pandemia mundial de COVID-19 em março de 2020; os países adotaram medidas sanitárias extraordinárias.", en: "WHO declared the global COVID-19 pandemic in March 2020; countries adopted extraordinary health measures." },
      source: { label: "OMS / WHO", urls: { es: "https://www.who.int/emergencies/diseases/novel-coronavirus-2019", pt: "https://www.who.int/emergencies/diseases/novel-coronavirus-2019", en: "https://www.who.int/emergencies/diseases/novel-coronavirus-2019" } } },
  ];
  const HISTORY_EVENTS_CO = [
    { id: "co-1948-bogotazo", year: 1948, category: "politics",
      title: { es: "Bogotazo", pt: "Bogotaço", en: "Bogotazo" },
      summary: { es: "Disturbios ocurridos en Bogotá tras el asesinato del líder político Jorge Eliécer Gaitán.", pt: "Distúrbios ocorridos em Bogotá após o assassinato do líder político Jorge Eliécer Gaitán.", en: "Riots in Bogotá after the assassination of political leader Jorge Eliécer Gaitán." },
      source: { label: "Wikipedia", urls: { es: "https://es.wikipedia.org/wiki/Bogotazo", pt: "https://pt.wikipedia.org/wiki/Bogotazo", en: "https://en.wikipedia.org/wiki/Bogotazo" } } },
    { id: "co-1985-armero", year: 1985, category: "disaster",
      title: { es: "Tragedia de Armero", pt: "Tragédia de Armero", en: "Armero tragedy" },
      summary: { es: "La erupción del volcán Nevado del Ruiz provocó flujos de lodo que sepultaron la población de Armero, en Tolima.", pt: "A erupção do vulcão Nevado del Ruiz provocou fluxos de lama que soterraram a população de Armero, em Tolima.", en: "The eruption of the Nevado del Ruiz volcano sent mudflows that buried the town of Armero, in Tolima." },
      source: { label: "Wikipedia", urls: { es: "https://es.wikipedia.org/wiki/Tragedia_de_Armero", pt: "https://pt.wikipedia.org/wiki/Trag%C3%A9dia_de_Armero", en: "https://en.wikipedia.org/wiki/Armero_tragedy" } } },
    { id: "co-1991-constitution", year: 1991, category: "politics",
      title: { es: "Constitución de 1991", pt: "Constituição de 1991", en: "1991 Constitution" },
      summary: { es: "Una asamblea constituyente promulgó una nueva Constitución que reemplazó la de 1886 y creó nuevas instituciones y derechos.", pt: "Uma assembleia constituinte promulgou uma nova Constituição que substituiu a de 1886 e criou novas instituições e direitos.", en: "A constituent assembly enacted a new Constitution replacing the 1886 charter and creating new institutions and rights." },
      source: { label: "Wikipedia", urls: { es: "https://es.wikipedia.org/wiki/Constituci%C3%B3n_de_Colombia", pt: "https://en.wikipedia.org/wiki/Colombian_Constitution_of_1991", en: "https://en.wikipedia.org/wiki/Colombian_Constitution_of_1991" } } },
    { id: "co-1999-eje-cafetero", year: 1999, category: "disaster",
      title: { es: "Terremoto del Eje Cafetero", pt: "Terremoto do Eixo Cafeeiro", en: "1999 Eje Cafetero earthquake" },
      summary: { es: "Un terremoto afectó el Eje Cafetero el 25 de enero de 1999, con graves daños en Armenia y otras poblaciones.", pt: "Um terremoto atingiu o Eixo Cafeeiro em 25 de janeiro de 1999, com graves danos em Armenia e outras cidades.", en: "An earthquake struck the Eje Cafetero region on 25 January 1999, causing severe damage in Armenia and nearby towns." },
      source: { label: "Wikipedia", urls: { es: "https://es.wikipedia.org/wiki/Terremoto_del_eje_cafetero_de_1999", pt: "https://en.wikipedia.org/wiki/1999_Colombia_earthquake", en: "https://en.wikipedia.org/wiki/1999_Colombia_earthquake" } } },
    { id: "co-2016-peace", year: 2016, category: "politics",
      title: { es: "Acuerdo de paz con las FARC-EP", pt: "Acordo de paz com as FARC-EP", en: "Peace agreement with the FARC-EP" },
      summary: { es: "El Estado colombiano y las FARC-EP firmaron un acuerdo de paz en 2016 tras décadas de conflicto armado.", pt: "O Estado colombiano e as FARC-EP assinaram um acordo de paz em 2016 após décadas de conflito armado.", en: "The Colombian State and the FARC-EP signed a peace agreement in 2016 after decades of armed conflict." },
      source: { label: "Wikipedia", urls: { es: "https://es.wikipedia.org/wiki/Acuerdo_de_paz_entre_el_Estado_colombiano_y_las_FARC-EP", pt: "https://en.wikipedia.org/wiki/Colombian_peace_process", en: "https://en.wikipedia.org/wiki/Colombian_peace_process" } } },
  ];

  function detectUserLocale() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = (params.get("lang") || "").toLowerCase();
    const browserTags = Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || "es"];

    let lang = null;
    if (paramLang === "es" || paramLang === "pt" || paramLang === "en") {
      lang = paramLang;
    } else {
      for (const raw of browserTags) {
        const t = String(raw || "").toLowerCase();
        if (t.startsWith("es")) { lang = "es"; break; }
        if (t.startsWith("pt")) { lang = "pt"; break; }
        if (t.startsWith("en")) { lang = "en"; break; }
      }
      if (!lang) lang = "en";
    }

    let country = lang === "pt" ? "BR" : lang === "en" ? "US" : "CO";
    if (!paramLang) {
      for (const raw of browserTags) {
        const t = String(raw || "").toLowerCase();
        if (t.includes("-co")) { country = "CO"; break; }
        if (t.includes("-mx")) { country = "MX"; break; }
        if (t.includes("-ar")) { country = "AR"; break; }
        if (t.includes("-es")) { country = "ES"; break; }
        if (t.includes("-br")) { country = "BR"; break; }
        if (t.includes("-us")) { country = "US"; break; }
        if (t.includes("-ca")) { country = "CA"; break; }
        if (t.startsWith("fr")) { country = "FR"; break; }
        if (t.startsWith("sv")) { country = "SE"; break; }
        if (t.startsWith("ja")) { country = "JP"; break; }
      }
    }
    return { lang, country };
  }

  const DETECTED = detectUserLocale();

  const state = {
    lang: DETECTED.lang,
    theme: (typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "linear" : "claude",
    birthYear: 1950,
    country: DETECTED.country,
    regionIdx: 0,
    scrubAge: REF_YEAR - 1950,
    dotScale: 1000,
    subjectLabel: I18N[DETECTED.lang].defaultSubject,
    cmpMode: "place",
    cmpCountry: DETECTED.country === "JP" ? "SE" : "JP",
    activeTab: "compare",
    historyExpanded: { health: true, disaster: true, politics: true },
    historySelectedEvent: null,
    family: [
      { label: DETECTED.lang === "en" ? "Grandma" : DETECTED.lang === "pt" ? "Avó" : "Abuela", year: 1950, country: DETECTED.country },
      { label: DETECTED.lang === "en" ? "Mom" : DETECTED.lang === "pt" ? "Mãe" : "Mamá", year: 1974, country: DETECTED.country },
      { label: DETECTED.lang === "en" ? "Me" : DETECTED.lang === "pt" ? "Eu" : "Yo", year: 1998, country: DETECTED.country },
    ],
    playing: false,
    playTimer: null,
    timelineExpanded: false,
    timelineCohortKey: "",
    voice: "third",
    showIqr: false,
    unsupported: null,
    widgetCreator: {
      kind: "guess", // "guess" | "progress"
      country: DETECTED.country,
      year: 1954,
      to: "",
      msg: "",
    },
    activeWidget: null, // { kind, country, year, to, msg, embed, guess, revealed }
    scrubTracked: false,
  };

  function track(ev) {
    if (window.SURVIVORS_MONITOR && typeof window.SURVIVORS_MONITOR.track === "function") {
      window.SURVIVORS_MONITOR.track(ev);
    }
  }

  function sanitizePlainText(str, maxLen) {
    return (str || "")
      .replace(/<script\b[^<]{0,256}<\/script>/gi, "")
      .replace(/<\/?[A-Za-z][^<>]{0,128}>/g, "")
      .replace(/[<>]/g, "")
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/www\.\S+/gi, "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen);
  }

  function encodeWidgetHash(cfg, embed) {
    const p = new URLSearchParams();
    p.set("k", cfg.kind === "progress" ? "progress" : "guess");
    p.set("c", cfg.country);
    p.set("y", String(cfg.year));
    const cleanTo = sanitizePlainText(cfg.to, 24);
    const cleanMsg = sanitizePlainText(cfg.msg, 80);
    if (cleanTo) p.set("to", cleanTo);
    if (cleanMsg) p.set("msg", cleanMsg);
    if (embed) p.set("embed", "1");
    return `#w=v1&${p.toString()}`;
  }

  function countryMinYear(iso2) {
    const c = DATA.countries[iso2];
    return c && typeof c.min_year === "number" ? c.min_year : MIN_COMPUTED;
  }

  function familyMinYear(iso2) {
    const c = DATA.countries[iso2];
    return c && typeof c.family_min_year === "number" ? c.family_min_year : countryMinYear(iso2);
  }

  function decodeWidgetHash(hash) {
    if (!hash || !hash.startsWith("#w=v1&")) return null;
    const p = new URLSearchParams(hash.slice(6));
    const kind = p.get("k") === "progress" ? "progress" : "guess";
    const iso2 = (p.get("c") || "").toUpperCase();
    const yr = parseInt(p.get("y") || "", 10);
    if (!DATA.countries[iso2] || isNaN(yr) || yr < countryMinYear(iso2) || yr > 2025) return null;
    return {
      kind,
      country: iso2,
      year: yr,
      to: sanitizePlainText(p.get("to") || "", 24),
      msg: sanitizePlainText(p.get("msg") || "", 80),
      embed: p.get("embed") === "1",
      guess: 500,
      revealed: false,
    };
  }

  function countryName(iso2) {
    const c = DATA.countries[iso2];
    if (!c) return iso2;
    return c["name_" + state.lang] || c.name_en;
  }

  function activePlaceLabel() {
    if (state.regionIdx > 0 && ADMIN1_PREVIEW[state.country]) {
      const r = ADMIN1_PREVIEW[state.country][state.regionIdx].replace(/\s*\(.*\)/, "");
      return `${r}, ${countryName(state.country)}`;
    }
    return countryName(state.country);
  }

  function getCohort(iso2, year) {
    if (year < countryMinYear(iso2) || year > REF_YEAR) return null;
    const c = DATA.countries[iso2];
    return c && c.cohorts[String(year)] ? c.cohorts[String(year)] : null;
  }

  function getFamilyCohort(iso2, year) {
    if (year < familyMinYear(iso2) || year > REF_YEAR) return null;
    const c = DATA.countries[iso2];
    return c && c.cohorts[String(year)] ? c.cohorts[String(year)] : null;
  }

  function syncFamilyYearBounds(clampYear) {
    const countrySel = document.getElementById("fam-country");
    const yearInput = document.getElementById("fam-year");
    const deathInput = document.getElementById("fam-death-year");
    if (!countrySel || !yearInput) return;
    const iso = countrySel.value || state.country;
    const minY = familyMinYear(iso);
    yearInput.min = String(minY);
    if (clampYear) {
      const y = Number(yearInput.value);
      if (!Number.isFinite(y) || y < minY) yearInput.value = String(minY);
      else if (y > 2025) yearInput.value = "2025";
    }
    if (deathInput) {
      const yNow = Number(yearInput.value);
      deathInput.min = String(Number.isFinite(yNow) && yNow >= minY ? Math.min(2025, Math.trunc(yNow)) : minY);
      if (deathInput.value && Number(deathInput.value) < Number(deathInput.min)) {
        deathInput.value = "";
        deathInput.setCustomValidity("");
      }
    }
  }

  function isComputedView() {
    return state.regionIdx === 0 && state.birthYear >= countryMinYear(state.country) && state.birthYear <= REF_YEAR;
  }

  function scaleVal(per1000, scale) {
    return scale === 100 ? Math.round(per1000 / 10) : per1000;
  }

  // Parse query state (?lang, ?c, ?y, ?theme, ?scale, ?variants=1, ?usability=1) and #f/#w fragments on boot
  function initFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("usability") === "1") {
      document.body.classList.add("usability-mode");
    }
    if (params.get("variants") === "1") {
      document.getElementById("variants-bar").hidden = false;
    }
    if (params.get("variants") === "1" || params.get("usability") === "1") {
      const monitorBadge = document.getElementById("monitor-count-badge");
      if (monitorBadge) monitorBadge.hidden = false;
    }
    const langParam = (params.get("lang") || "").toLowerCase();
    if (langParam === "es" || langParam === "pt" || langParam === "en") {
      const prevDefault = I18N[state.lang].defaultSubject;
      state.lang = langParam;
      if (state.subjectLabel === prevDefault) state.subjectLabel = I18N[state.lang].defaultSubject;
      state.family = [
        { label: state.lang === "en" ? "Grandma" : state.lang === "pt" ? "Avó" : "Abuela", year: 1950, country: state.country },
        { label: state.lang === "en" ? "Mom" : state.lang === "pt" ? "Mãe" : "Mamá", year: 1974, country: state.country },
        { label: state.lang === "en" ? "Me" : state.lang === "pt" ? "Eu" : "Yo", year: 1998, country: state.country },
      ];
    }
    const cParam = (params.get("c") || params.get("country") || "").toUpperCase();
    if (cParam && DATA.countries[cParam]) {
      state.country = cParam;
      state.regionIdx = 0;
      state.cmpCountry = cParam === "JP" ? "SE" : "JP";
      state.widgetCreator.country = cParam;
      state.family = state.family.map((m) => ({ ...m, country: cParam }));
    }
    const yParam = parseInt(params.get("y") || params.get("year") || "", 10);
    if (!isNaN(yParam)) {
      const minY = countryMinYear(state.country);
      state.birthYear = Math.max(minY, Math.min(2025, yParam));
      state.scrubAge = REF_YEAR - state.birthYear;
    }
    if (params.get("scale") === "100") state.dotScale = 100;
    else if (params.get("scale") === "1000") state.dotScale = 1000;
    const themeParam = params.get("theme");
    if (themeParam === "linear" || themeParam === "shadcn" || themeParam === "claude" || themeParam === "projector") state.theme = themeParam;
    else if (themeParam === "dark") state.theme = "linear";
    else if (themeParam === "light") state.theme = "shadcn";
    if (params.get("voice") === "first" || params.get("voice") === "third") state.voice = params.get("voice");
    if (window.location.hash.startsWith("#f=v1&")) {
      const rawHash = window.location.hash.slice(6);
      let rawM = "";
      for (const part of rawHash.split("&")) {
        if (part.startsWith("m=")) rawM = part.slice(2);
      }
      const items = rawM.split(";").filter(Boolean).slice(0, 6);
      const parsed = [];
      for (const item of items) {
        const [labelEnc, yrStr, iso2, deathStr] = item.split(",");
        const yr = parseInt(yrStr, 10);
        if (labelEnc && !isNaN(yr) && DATA.countries[iso2] && yr >= familyMinYear(iso2) && yr <= 2025) {
          let cleanLabel = labelEnc;
          try { cleanLabel = decodeURIComponent(labelEnc); } catch (_) { /* keep raw */ }
          let deathYear = null;
          if (deathStr) {
            const dy = parseInt(deathStr, 10);
            if (!Number.isInteger(dy) || dy < yr || dy > REF_YEAR) continue;
            deathYear = dy;
          }
          const member = { label: cleanLabel.slice(0, 18), year: yr, country: iso2 };
          if (deathYear !== null) member.deathYear = deathYear;
          parsed.push(member);
        }
      }
      if (parsed.length > 0) {
        state.family = parsed;
        state.birthYear = parsed[0].year;
        state.country = parsed[0].country;
        state.scrubAge = REF_YEAR - state.birthYear;
        state.activeTab = "family";
        const rb = document.getElementById("receiver-banner");
        rb.hidden = false;
        document.getElementById("receiver-text").textContent =
          I18N[state.lang].familySharedBanner(parsed.map((p) => `${p.label} ${p.year}`).join(" · "));
      }
    }
    const parsedWidget = decodeWidgetHash(window.location.hash);
    if (parsedWidget) {
      state.activeWidget = parsedWidget;
      state.country = parsedWidget.country;
      state.birthYear = parsedWidget.year;
      state.scrubAge = REF_YEAR - parsedWidget.year;
      if (parsedWidget.embed) {
        document.body.classList.add("embed-mode");
      }
      track(`widget_opened:${parsedWidget.kind}`);
    }
    track("view_loaded");
    document.documentElement.lang = state.lang;
    document.documentElement.setAttribute("data-theme", state.theme);
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function buildShareUrl() {
    const p = new URLSearchParams();
    p.set("c", state.country);
    p.set("y", String(state.birthYear));
    p.set("lang", state.lang);
    p.set("theme", state.theme);
    p.set("scale", String(state.dotScale));
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }

  function currentShareText() {
    const tr = I18N[state.lang];
    if (isComputedView()) {
      const coh = getCohort(state.country, state.birthYear);
      if (coh) {
        const lo = scaleVal(coh.l[state.scrubAge], state.dotScale);
        const hi = scaleVal(coh.h[state.scrubAge], state.dotScale);
        return state.voice === "first"
          ? tr.headlineFirst(state.dotScale, activePlaceLabel(), state.birthYear, lo, hi)
          : tr.headlineThird(state.dotScale, activePlaceLabel(), state.birthYear, lo, hi);
      }
    }
    return `${tr.heroQ} — ${tr.brandName}`;
  }

  function syncShareLinks() {
    const url = buildShareUrl();
    const text = currentShareText();
    const wa = document.getElementById("res-share-wa");
    const tg = document.getElementById("res-share-tg");
    if (wa) wa.href = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
    if (tg) tg.href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  }

  let urlSyncTimer = null;
  function scheduleUrlSync() {
    if (window.location.hash.startsWith("#f=") || window.location.hash.startsWith("#w=") || state.activeWidget) return;
    if (urlSyncTimer) clearTimeout(urlSyncTimer);
    urlSyncTimer = setTimeout(() => {
      const p = new URLSearchParams(window.location.search);
      p.set("c", state.country);
      p.set("y", String(state.birthYear));
      p.set("lang", state.lang);
      p.set("theme", state.theme);
      p.set("scale", String(state.dotScale));
      try {
        window.history.replaceState(null, "", `${window.location.pathname}?${p.toString()}${window.location.hash}`);
      } catch (_) {
        /* file:// or sandboxed embeds may reject history updates; the app still works */
      }
    }, 180);
  }

  function encodeFamilyHash() {
    const encoded = state.family
      .slice(0, 6)
      .map((m) => `${encodeURIComponent(m.label)},${m.year},${m.country}${m.deathYear ? `,${m.deathYear}` : ""}`)
      .join(";");
    return `#f=v1&m=${encoded}`;
  }

  function parseHexColor(hex) {
    const s = (hex || "").trim();
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (m) {
      let h = m[1];
      if (h.length === 3) h = h.split("").map((c) => c + c).join("");
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    const rgb = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
    if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
    return null;
  }

  function mixColor(lowHex, highHex, t) {
    const a = parseHexColor(lowHex) || [217, 236, 234];
    const b = parseHexColor(highHex) || [29, 107, 104];
    const u = Math.max(0, Math.min(1, t));
    const c = a.map((v, i) => Math.round(v + (b[i] - v) * u));
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  }

  // Render Atlas SVG with live choropleth re-coloring
  function renderAtlas() {
    const svg = document.getElementById("world-atlas");
    svg.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";
    const rootStyles = getComputedStyle(document.documentElement);
    const colLow = rootStyles.getPropertyValue("--alive-soft").trim() || "#d9ecea";
    const colHigh = rootStyles.getPropertyValue("--alive").trim() || "#1d6b68";

    // Subtle equirectangular graticule lines
    for (let y = 76; y < 380; y += 76) {
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", "0");
      line.setAttribute("x2", "820");
      line.setAttribute("y1", String(y));
      line.setAttribute("y2", String(y));
      line.setAttribute("stroke", "var(--border)");
      line.setAttribute("stroke-opacity", "0.35");
      line.setAttribute("stroke-dasharray", "3 4");
      svg.appendChild(line);
    }

    for (const s of MAP_SHAPES) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", s.d);
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");
      const fullName = s.supported ? countryName(s.iso2) : s.name;
      path.setAttribute("aria-label", fullName);
      path.classList.add("map-country");
      if (!s.supported) {
        path.classList.add("unsupported");
      } else {
        const coh = getCohort(s.iso2, state.birthYear);
        if (coh) {
          const ratio = coh.m[coh.m.length - 1] / 1000;
          // Map survival ratio [0.45..1.0] between the low/high survival tokens (canvas/SVG-safe rgb).
          const norm = Math.max(0, Math.min(1, (ratio - 0.45) / 0.55));
          path.style.fill = mixColor(colLow, colHigh, norm);
          const last = coh.l.length - 1;
          path.setAttribute(
            "aria-label",
            `${fullName}: ${I18N[state.lang].cmpStatRange(coh.l[last], coh.h[last], state.dotScale)}`
          );
        } else {
          path.style.fill = "var(--model-stripe)";
        }
        const isSelected = s.iso2 === state.country && !state.unsupported;
        path.setAttribute("aria-pressed", String(isSelected));
        if (isSelected) {
          path.classList.add("selected");
        }
      }

      const selectHandler = () => {
        if (s.supported) {
          state.unsupported = null;
          state.country = s.iso2;
          state.regionIdx = 0;
          track(`country_selected:${s.iso2}`);
          renderAll();
        } else {
          state.unsupported = { iso2: s.iso2, name: s.name };
          track(`unsupported_country_clicked:${s.iso2}`);
          renderAll();
        }
      };
      path.addEventListener("click", selectHandler);
      path.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectHandler();
        }
      });
      svg.appendChild(path);

      const text = document.createElementNS(ns, "text");
      text.setAttribute("x", String(s.cx));
      text.setAttribute("y", String(s.cy + 4));
      text.classList.add("map-label");
      text.textContent = s.label;
      svg.appendChild(text);
    }

    // Quick touch chips below map
    const quick = document.getElementById("country-quick-row");
    quick.innerHTML = "";
    for (const iso2 of Object.keys(DATA.countries)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn" + (iso2 === state.country && !state.unsupported ? " active" : "");
      btn.textContent = countryName(iso2);
      btn.addEventListener("click", () => {
        state.unsupported = null;
        state.country = iso2;
        state.regionIdx = 0;
        track(`country_selected:${iso2}`);
        renderAll();
      });
      quick.appendChild(btn);
    }
  }

  // Render Canvas2D Cohort Crowd (4-bucket batched drawing, crisp DPR <= 2)
  function drawCrowd(canvas, lowPer1000, highPer1000, scale, isPrimary, subjectLabel, aspectRatio) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(260, rect.width || canvas.width);
    const ratio = aspectRatio || (isPrimary ? 0.66 : 0.56);
    const cssH = Math.round(cssW * ratio);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const styles = getComputedStyle(document.documentElement);
    const colAlive = (isPrimary ? styles.getPropertyValue("--alive").trim() : styles.getPropertyValue("--compare").trim()) || "#1d6b68";
    const colUnc = styles.getPropertyValue("--uncertain").trim() || "#7aa7a4";
    const colDep = styles.getPropertyValue("--departed").trim() || "#d0d5da";
    const colSub = styles.getPropertyValue("--subject").trim() || "#c4681c";

    const cols = scale === 100 ? 10 : 40;
    const rows = scale === 100 ? 10 : 25;
    const pad = isPrimary ? 16 : 10;
    const cellW = (cssW - pad * 2) / cols;
    const cellH = (cssH - pad * 2) / rows;
    const r = Math.max(2.1, Math.min(cellW, cellH) * (scale === 100 ? 0.36 : 0.34));

    if (lowPer1000 === null) {
      // Uncomputed placeholder view (zero invented numbers!)
      ctx.fillStyle = colDep;
      for (let i = 0; i < scale; i++) {
        const x = pad + (i % cols + 0.5) * cellW;
        const y = pad + (Math.floor(i / cols) + 0.5) * cellH;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = styles.getPropertyValue("--ink").trim();
      ctx.font = "600 15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("entre A y B (pendiente de cálculo validado)", cssW / 2, cssH / 2);
      return;
    }

    const lowCount = Math.min(scale, Math.max(0, scaleVal(lowPer1000, scale)));
    const highCount = Math.min(scale, Math.max(lowCount, scaleVal(highPer1000, scale)));
    const subjectIdx = isPrimary && lowCount > 0 ? Math.floor(lowCount * 0.42) : -1;

    const alivePath = new Path2D();
    const depPath = new Path2D();
    const uncCoords = [];
    let subCoord = null;

    for (let i = 0; i < scale; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + (col + 0.5) * cellW;
      const y = pad + (row + 0.5) * cellH;
      if (i === subjectIdx) {
        subCoord = [x, y];
      } else if (i < lowCount) {
        alivePath.moveTo(x + r, y);
        alivePath.arc(x, y, r, 0, Math.PI * 2);
      } else if (i < highCount) {
        uncCoords.push([x, y]);
      } else {
        depPath.moveTo(x + r, y);
        depPath.arc(x, y, r, 0, Math.PI * 2);
      }
    }

    ctx.fillStyle = colDep;
    ctx.fill(depPath);

    ctx.fillStyle = colAlive;
    ctx.fill(alivePath);

    // Half-tone uncertain dots: translucent fill + dashed ring
    ctx.fillStyle = colUnc;
    ctx.globalAlpha = 0.45;
    for (const [x, y] of uncCoords) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colUnc;
    ctx.lineWidth = scale === 100 ? 1.8 : 1.1;
    ctx.setLineDash([2, 2]);
    for (const [x, y] of uncCoords) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Single warm subject dot
    if (subCoord) {
      const [sx, sy] = subCoord;
      ctx.fillStyle = colSub;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = styles.getPropertyValue("--surface").trim();
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  function prefersReducedMotion() {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // Ola-style smooth interpolation for the visual dot states. Text/readouts always show the final
  // computed integers immediately; only the canvas visual eases between two computed endpoints.
  function animateCrowd(canvas, low, high, scale, isPrimary, subjectLabel, aspectRatio) {
    const existing = canvas._crowdAnim;
    if (existing && existing.targetLow === low && existing.targetHigh === high && existing.scale === scale) {
      return;
    }
    if (existing && existing.raf) cancelAnimationFrame(existing.raf);
    const canAnimate =
      existing &&
      existing.scale === scale &&
      !prefersReducedMotion() &&
      low !== null &&
      high !== null &&
      existing.curLow !== null &&
      existing.curHigh !== null &&
      !canvas.hidden;
    if (!canAnimate) {
      drawCrowd(canvas, low, high, scale, isPrimary, subjectLabel, aspectRatio);
      canvas._crowdAnim = { curLow: low, curHigh: high, targetLow: low, targetHigh: high, scale, raf: 0 };
      return;
    }
    const fromLow = existing.curLow;
    const fromHigh = existing.curHigh;
    const anim = { curLow: fromLow, curHigh: fromHigh, targetLow: low, targetHigh: high, scale, raf: 0 };
    canvas._crowdAnim = anim;
    const startTime = performance.now();
    const duration = isPrimary ? 240 : 190;
    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      anim.curLow = fromLow + (low - fromLow) * e;
      anim.curHigh = fromHigh + (high - fromHigh) * e;
      drawCrowd(canvas, anim.curLow, anim.curHigh, scale, isPrimary, subjectLabel, aspectRatio);
      if (t < 1) {
        anim.raf = requestAnimationFrame(tick);
      } else {
        anim.curLow = low;
        anim.curHigh = high;
        anim.raf = 0;
      }
    };
    anim.raf = requestAnimationFrame(tick);
  }

  function resetCrowdAnimation() {
    for (const id of ["crowd-canvas", "cmp-canvas-left", "cmp-canvas-right", "wp-crowd-canvas"]) {
      const c = document.getElementById(id);
      if (!c) continue;
      if (c._crowdAnim && c._crowdAnim.raf) cancelAnimationFrame(c._crowdAnim.raf);
      delete c._crowdAnim;
    }
  }

  let timelineHoverPoints = null;
  let timelineHoverMeta = null;
  let lastTimelineCohortKey = "";
  let srAnnounceTimer = null;
  let lastAnnouncedHeadline = "";
  function announceHeadline(text) {
    if (!text || text === lastAnnouncedHeadline) return;
    if (srAnnounceTimer) clearTimeout(srAnnounceTimer);
    srAnnounceTimer = setTimeout(() => {
      const sr = document.getElementById("sr-status");
      if (sr) sr.textContent = text;
      lastAnnouncedHeadline = text;
    }, 450);
  }

  // Render Timeline SVG + Dotted Last-Data Line + Colored "Today*" Line + Star Footnote
  function renderTimeline(coh) {
    const tr = I18N[state.lang];
    const cohortKey = `${state.country}:${state.birthYear}`;
    if (state.timelineCohortKey !== cohortKey) {
      state.timelineCohortKey = cohortKey;
      state.timelineExpanded = false;
    }
    const highlightsActive = state.timelineExpanded && state.country === "CO";
    const timelinePanelEl = document.getElementById("timeline-panel");
    if (timelinePanelEl) timelinePanelEl.classList.toggle("is-expanded", highlightsActive);
    const svg = document.getElementById("timeline-svg");
    const ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";
    const tooltipEl = document.getElementById("timeline-tooltip");
    if (tooltipEl) tooltipEl.hidden = true;
    const W = 560, H = highlightsActive ? 318 : 264;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const padL = 46, padR = 32, padT = 32, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxAge = Math.max(1, REF_YEAR - state.birthYear);
    const estEndAge = Math.max(0, Math.min(maxAge, EST_END - state.birthYear));

    const scrubber = document.getElementById("age-scrubber");
    scrubber.max = String(maxAge);
    if (state.scrubAge > maxAge) state.scrubAge = maxAge;
    scrubber.value = String(state.scrubAge);

    const xOf = (age) => padL + (age / maxAge) * plotW;
    const yOf = (per1000) => padT + (1 - per1000 / 1000) * plotH;

    // Gradient stroke/fill for the observed curve (Cult UI Analytics Chart-inspired, resolved colors for SVG safety).
    const tlStyles = getComputedStyle(document.documentElement);
    const tlAliveHex = tlStyles.getPropertyValue("--alive").trim() || "#1d6b68";
    const tlCompareHex = tlStyles.getPropertyValue("--compare").trim() || "#3b5ba5";
    const defs = document.createElementNS(ns, "defs");
    const strokeGrad = document.createElementNS(ns, "linearGradient");
    strokeGrad.setAttribute("id", "tl-stroke-grad");
    strokeGrad.setAttribute("x1", "0");
    strokeGrad.setAttribute("y1", "0");
    strokeGrad.setAttribute("x2", "1");
    strokeGrad.setAttribute("y2", "0");
    const stopA = document.createElementNS(ns, "stop");
    stopA.setAttribute("offset", "0%");
    stopA.setAttribute("stop-color", tlAliveHex);
    const stopB = document.createElementNS(ns, "stop");
    stopB.setAttribute("offset", "100%");
    stopB.setAttribute("stop-color", tlCompareHex);
    strokeGrad.appendChild(stopA);
    strokeGrad.appendChild(stopB);
    defs.appendChild(strokeGrad);
    const areaGrad = document.createElementNS(ns, "linearGradient");
    areaGrad.setAttribute("id", "tl-area-grad");
    areaGrad.setAttribute("x1", "0");
    areaGrad.setAttribute("y1", "0");
    areaGrad.setAttribute("x2", "0");
    areaGrad.setAttribute("y2", "1");
    const areaStopA = document.createElementNS(ns, "stop");
    areaStopA.setAttribute("offset", "0%");
    areaStopA.setAttribute("stop-color", tlAliveHex);
    areaStopA.setAttribute("stop-opacity", "0.14");
    const areaStopB = document.createElementNS(ns, "stop");
    areaStopB.setAttribute("offset", "100%");
    areaStopB.setAttribute("stop-color", tlAliveHex);
    areaStopB.setAttribute("stop-opacity", "0");
    areaGrad.appendChild(areaStopA);
    areaGrad.appendChild(areaStopB);
    defs.appendChild(areaGrad);
    svg.appendChild(defs);

    const shouldDrawCurve = !prefersReducedMotion() && cohortKey !== lastTimelineCohortKey && Boolean(coh) && isComputedView();
    if (coh && isComputedView()) lastTimelineCohortKey = cohortKey;

    // Horizontal grid & Y labels (integer per 1000 or 100)
    for (const tick of [0, 250, 500, 750, 1000]) {
      const y = yOf(tick);
      const gl = document.createElementNS(ns, "line");
      gl.setAttribute("x1", String(padL));
      gl.setAttribute("x2", String(W - padR));
      gl.setAttribute("y1", String(y));
      gl.setAttribute("y2", String(y));
      gl.setAttribute("stroke", "var(--border)");
      gl.setAttribute("stroke-opacity", "0.55");
      svg.appendChild(gl);

      const lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", String(padL - 8));
      lbl.setAttribute("y", String(y + 4));
      lbl.setAttribute("text-anchor", "end");
      lbl.setAttribute("font-size", "11");
      lbl.setAttribute("fill", "var(--ink-muted)");
      lbl.textContent = fmt(scaleVal(tick, state.dotScale), state.lang);
      svg.appendChild(lbl);
    }

    // X-axis year ticks
    const step = maxAge > 50 ? 20 : maxAge > 20 ? 10 : 5;
    for (let a = 0; a <= maxAge; a += step) {
      const x = xOf(a);
      const lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", String(x));
      lbl.setAttribute("y", String(H - 10));
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("font-size", "11");
      lbl.setAttribute("fill", "var(--ink-muted)");
      lbl.textContent = `${state.birthYear + a}`;
      svg.appendChild(lbl);
    }

    // Optional D11 A/B test: structural lifespan dispersion (IQR 25%–75% period 2023) clearly separated on age axis
    if (state.showIqr && DATA.countries[state.country]) {
      const [q25, q50, q75] = DATA.countries[state.country].period_2023_iqr;
      const x1 = xOf(Math.min(maxAge, q25));
      const x2 = xOf(Math.min(maxAge, q75));
      if (q25 <= maxAge) {
        const bar = document.createElementNS(ns, "rect");
        bar.setAttribute("x", String(x1));
        bar.setAttribute("y", String(padT + plotH - 8));
        bar.setAttribute("width", String(Math.max(4, x2 - x1)));
        bar.setAttribute("height", "8");
        bar.setAttribute("fill", "var(--compare)");
        bar.setAttribute("fill-opacity", "0.35");
        svg.appendChild(bar);
        const note = document.createElementNS(ns, "text");
        note.setAttribute("x", String(W - padR));
        note.setAttribute("y", String(padT + plotH - 12));
        note.setAttribute("text-anchor", "end");
        note.setAttribute("font-size", "10");
        note.setAttribute("fill", "var(--compare)");
        note.textContent = `IQR 2023: ${q25}–${q75} (med. ${q50})`;
        svg.appendChild(note);
      }
    }

    if (coh && isComputedView()) {
      // Epistemic uncertainty ribbon [l, h]
      let areaD = `M ${xOf(0)} ${yOf(coh.h[0])}`;
      for (let a = 1; a <= maxAge; a++) areaD += ` L ${xOf(a)} ${yOf(coh.h[a])}`;
      for (let a = maxAge; a >= 0; a--) areaD += ` L ${xOf(a)} ${yOf(coh.l[a])}`;
      areaD += " Z";
      const ribbon = document.createElementNS(ns, "path");
      ribbon.setAttribute("d", areaD);
      ribbon.setAttribute("fill", "var(--uncertain)");
      ribbon.setAttribute("fill-opacity", "0.28");
      svg.appendChild(ribbon);

      // Modeled pre-1950 backcast segment (e.g. Colombia 1935..=1949)
      const obsStartAge = Math.max(0, Math.min(maxAge, MIN_COMPUTED - state.birthYear));
      if (obsStartAge > 0) {
        let modD = `M ${xOf(0)} ${yOf(coh.m[0])}`;
        for (let a = 1; a <= obsStartAge; a++) modD += ` L ${xOf(a)} ${yOf(coh.m[a])}`;
        const modPath = document.createElementNS(ns, "path");
        modPath.setAttribute("d", modD);
        modPath.setAttribute("fill", "none");
        modPath.setAttribute("stroke", "var(--model-stripe)");
        modPath.setAttribute("stroke-width", "2.6");
        modPath.setAttribute("stroke-dasharray", "4 3");
        svg.appendChild(modPath);
      }

      // Soft gradient area + gradient-stroked observed segment (max(birthYear, 1950)..=2023)
      if (estEndAge > obsStartAge) {
        let obsD = `M ${xOf(obsStartAge)} ${yOf(coh.m[obsStartAge])}`;
        for (let a = obsStartAge + 1; a <= estEndAge; a++) obsD += ` L ${xOf(a)} ${yOf(coh.m[a])}`;
        const areaD = `${obsD} L ${xOf(estEndAge)} ${padT + plotH} L ${xOf(obsStartAge)} ${padT + plotH} Z`;
        const areaPath = document.createElementNS(ns, "path");
        areaPath.setAttribute("d", areaD);
        areaPath.setAttribute("fill", "url(#tl-area-grad)");
        areaPath.setAttribute("stroke", "none");
        svg.appendChild(areaPath);
        const obsPath = document.createElementNS(ns, "path");
        obsPath.setAttribute("d", obsD);
        obsPath.setAttribute("fill", "none");
        obsPath.setAttribute("stroke", "url(#tl-stroke-grad)");
        obsPath.setAttribute("stroke-width", "2.8");
        obsPath.setAttribute("stroke-linecap", "round");
        obsPath.setAttribute("stroke-linejoin", "round");
        svg.appendChild(obsPath);
        if (shouldDrawCurve && typeof obsPath.getTotalLength === "function" && typeof obsPath.animate === "function") {
          const len = obsPath.getTotalLength();
          if (len > 0) {
            obsPath.style.strokeDasharray = `${len}`;
            obsPath.style.strokeDashoffset = `${len}`;
            const drawAnim = obsPath.animate(
              [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
              { duration: 520, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" }
            );
            const clearDraw = () => {
              obsPath.style.strokeDasharray = "";
              obsPath.style.strokeDashoffset = "";
            };
            drawAnim.addEventListener("finish", clearDraw);
            drawAnim.addEventListener("cancel", clearDraw);
          }
        }
      }

      timelineHoverPoints = [];
      for (let a = 0; a <= maxAge; a++) {
        timelineHoverPoints.push({
          age: a,
          year: state.birthYear + a,
          x: xOf(a),
          y: yOf(coh.m[a]),
          lo: coh.l[a],
          hi: coh.h[a],
          proj: state.birthYear + a > EST_END,
        });
      }
      timelineHoverMeta = { W, H, padL, plotW, padT, plotH, maxAge };

      // Projected dashed segment (2023..=2026) in distinct projection color
      if (maxAge > estEndAge) {
        let projD = `M ${xOf(estEndAge)} ${yOf(coh.m[estEndAge])}`;
        for (let a = estEndAge + 1; a <= maxAge; a++) projD += ` L ${xOf(a)} ${yOf(coh.m[a])}`;
        const projPath = document.createElementNS(ns, "path");
        projPath.setAttribute("d", projD);
        projPath.setAttribute("fill", "none");
        projPath.setAttribute("stroke", "var(--proj-stripe)");
        projPath.setAttribute("stroke-width", "2.8");
        projPath.setAttribute("stroke-dasharray", "5 3");
        svg.appendChild(projPath);
      }

      // Sourced shock markers
      for (const sh of SHOCKS) {
        const shAge = sh.year - state.birthYear;
        if (shAge >= 0 && shAge <= maxAge) {
          const sx = xOf(shAge);
          const ml = document.createElementNS(ns, "line");
          ml.setAttribute("x1", String(sx));
          ml.setAttribute("x2", String(sx));
          ml.setAttribute("y1", String(padT));
          ml.setAttribute("y2", String(padT + plotH));
          ml.setAttribute("stroke", "var(--ink-muted)");
          ml.setAttribute("stroke-dasharray", "2 4");
          ml.setAttribute("stroke-opacity", "0.45");
          svg.appendChild(ml);
        }
      }

      // Dotted vertical line indicating LAST OBSERVED DATA (2023)
      if (state.birthYear <= EST_END && estEndAge < maxAge) {
        const ex = xOf(estEndAge);
        const estLine = document.createElementNS(ns, "line");
        estLine.setAttribute("x1", String(ex));
        estLine.setAttribute("x2", String(ex));
        estLine.setAttribute("y1", String(padT));
        estLine.setAttribute("y2", String(padT + plotH));
        estLine.setAttribute("stroke", "var(--ink-muted)");
        estLine.setAttribute("stroke-width", "1.6");
        estLine.setAttribute("stroke-dasharray", "2 3");
        svg.appendChild(estLine);

        const estLbl = document.createElementNS(ns, "text");
        estLbl.setAttribute("x", String(ex - 6));
        estLbl.setAttribute("y", String(padT - 10));
        estLbl.setAttribute("text-anchor", "end");
        estLbl.setAttribute("font-size", "10.5");
        estLbl.setAttribute("font-weight", "600");
        estLbl.setAttribute("fill", "var(--ink-muted)");
        estLbl.textContent = tr.lastDataLabel;
        svg.appendChild(estLbl);
      }

      // Final colored vertical line labelled "Hoy*" / "Hoje*" / "Today*" at 2026
      const tx = xOf(maxAge);
      const todayLine = document.createElementNS(ns, "line");
      todayLine.setAttribute("x1", String(tx));
      todayLine.setAttribute("x2", String(tx));
      todayLine.setAttribute("y1", String(padT));
      todayLine.setAttribute("y2", String(padT + plotH));
      todayLine.setAttribute("stroke", "var(--subject)");
      todayLine.setAttribute("stroke-width", "2.2");
      svg.appendChild(todayLine);

      const todayLbl = document.createElementNS(ns, "text");
      todayLbl.setAttribute("x", String(tx));
      todayLbl.setAttribute("y", String(padT - 10));
      todayLbl.setAttribute("text-anchor", "middle");
      todayLbl.setAttribute("font-size", "11.5");
      todayLbl.setAttribute("font-weight", "700");
      todayLbl.setAttribute("fill", "var(--subject)");
      todayLbl.textContent = tr.todayLabel;
      svg.appendChild(todayLbl);

      // Active scrub cursor (distinct if scrubbed earlier than Today*)
      const cx = xOf(state.scrubAge);
      const cy = yOf(coh.m[state.scrubAge]);
      if (state.scrubAge < maxAge) {
        const cursor = document.createElementNS(ns, "line");
        cursor.setAttribute("x1", String(cx));
        cursor.setAttribute("x2", String(cx));
        cursor.setAttribute("y1", String(padT));
        cursor.setAttribute("y2", String(padT + plotH));
        cursor.setAttribute("stroke", "var(--ink)");
        cursor.setAttribute("stroke-width", "1.5");
        cursor.setAttribute("stroke-opacity", "0.65");
        svg.appendChild(cursor);
      }

      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("cx", String(cx));
      dot.setAttribute("cy", String(cy));
      dot.setAttribute("r", "5.5");
      dot.setAttribute("fill", "var(--subject)");
      dot.setAttribute("stroke", "var(--surface)");
      dot.setAttribute("stroke-width", "2");
      svg.appendChild(dot);

      const scrubYear = state.birthYear + state.scrubAge;
      const lo = scaleVal(coh.l[state.scrubAge], state.dotScale);
      const hi = scaleVal(coh.h[state.scrubAge], state.dotScale);
      document.getElementById("timeline-readout").textContent =
        tr.timelineReadout(scrubYear, state.scrubAge, lo, hi, state.dotScale);
    } else {
      timelineHoverPoints = null;
      timelineHoverMeta = null;
      lastTimelineCohortKey = "";
      const msg = document.createElementNS(ns, "text");
      msg.setAttribute("x", String(W / 2));
      msg.setAttribute("y", String(H / 2));
      msg.setAttribute("text-anchor", "middle");
      msg.setAttribute("fill", "var(--ink-muted)");
      msg.setAttribute("font-size", "13");
      msg.textContent = tr.timelinePlaceholder;
      svg.appendChild(msg);
      document.getElementById("timeline-readout").textContent = `${state.birthYear + state.scrubAge}: ${tr.abRange}`;
    }

    document.getElementById("timeline-star-footnote").textContent = tr.starFootnote;

    // Continuous Per-Cell Coverage Stripe
    const stripe = document.getElementById("coverage-stripe");
    stripe.innerHTML = "";
    let pre1950Yrs = 0, estYrs = 0, projYrs = 0;
    for (let a = 0; a <= maxAge; a++) {
      const yr = state.birthYear + a;
      if (!isComputedView() || yr < MIN_COMPUTED) pre1950Yrs++;
      else if (yr <= EST_END) estYrs++;
      else projYrs++;
    }
    const total = Math.max(1, pre1950Yrs + estYrs + projYrs);
    const addSeg = (cnt, cls) => {
      if (cnt <= 0) return;
      const div = document.createElement("div");
      div.className = "stripe-seg " + cls;
      div.style.width = ((cnt / total) * 100).toFixed(2) + "%";
      stripe.appendChild(div);
    };
    addSeg(pre1950Yrs, "stripe-model");
    addSeg(estYrs, "stripe-est");
    addSeg(projYrs, "stripe-proj");
    document.getElementById("coverage-summary").textContent =
      isComputedView()
        ? tr.covSummary(pre1950Yrs, estYrs, projYrs)
        : tr.coveragePending;

    // Sourced shock pills
    const shockList = document.getElementById("shock-list");
    shockList.innerHTML = "";
    for (const sh of SHOCKS) {
      if (sh.year >= state.birthYear && sh.year <= REF_YEAR) {
        const span = document.createElement("span");
        span.className = "shock-pill";
        span.textContent = sh["label_" + state.lang] || sh.label_en;
        shockList.appendChild(span);
      }
    }
  }

  function renderTimelineHighlights() {
    const panel = document.getElementById("timeline-highlights");
    const title = document.getElementById("timeline-highlights-title");
    const note = document.getElementById("timeline-highlights-note");
    const status = document.getElementById("timeline-highlights-status");
    const list = document.getElementById("timeline-highlights-list");
    if (!panel || !list) return;
    const active = state.timelineExpanded && state.country === "CO";
    if (!active) {
      panel.hidden = true;
      panel.classList.remove("is-expanded");
      panel.dataset.key = "";
      list.innerHTML = "";
      status.textContent = "";
      return;
    }
    const tr = I18N[state.lang];
    panel.hidden = false;
    title.textContent = tr.timelineHighlightsTitle;
    note.textContent = tr.timelineHighlightsNote;
    const key = `${state.country}:${state.birthYear}:${state.lang}`;
    const events = [...HISTORY_EVENTS_CO, ...HISTORY_EVENTS_GLOBAL].sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
    if (panel.dataset.key !== key) {
      panel.dataset.key = key;
      list.innerHTML = "";
      for (const ev of events) {
        const li = document.createElement("li");
        li.className = "timeline-event";
        li.dataset.eventId = ev.id;
        li.dataset.year = String(ev.year);
        li.dataset.cat = ev.category;
        const yearEl = document.createElement("span");
        yearEl.className = "mm-event-year";
        yearEl.textContent = String(ev.year);
        const body = document.createElement("div");
        const head = document.createElement("strong");
        head.textContent = ev.title[state.lang] || ev.title.es;
        const meta = document.createElement("span");
        meta.className = "timeline-event-meta";
        const relative = ev.year < state.birthYear ? tr.historyBeforeBirth(ev.year) : tr.historyAtAge(ev.year - state.birthYear, ev.year);
        meta.textContent = `${tr["historyCat_" + ev.category] || ev.category} · ${relative}`;
        const summary = document.createElement("p");
        summary.className = "timeline-event-summary";
        summary.textContent = ev.summary[state.lang] || ev.summary.es;
        body.append(head, meta, summary);
        li.append(yearEl, body);
        list.appendChild(li);
      }
      panel.classList.remove("is-expanded");
    }
    const yearNow = state.birthYear + state.scrubAge;
    let latest = null;
    for (const li of list.children) {
      const visible = Number(li.dataset.year) <= yearNow;
      li.classList.toggle("is-visible", visible);
      li.setAttribute("aria-hidden", String(!visible));
      if (visible) latest = li;
    }
    const statusText = latest ? `${latest.dataset.year} · ${latest.querySelector("strong")?.textContent || ""}` : "";
    if (status.textContent !== statusText) status.textContent = statusText;
    if (!panel.classList.contains("is-expanded")) {
      requestAnimationFrame(() => {
        if (state.timelineExpanded && state.country === "CO") panel.classList.add("is-expanded");
      });
    }
  }

  function renderCompare(coh) {
    const tr = I18N[state.lang];
    const cmpWrap = document.getElementById("cmp-country-wrap");
    cmpWrap.hidden = state.cmpMode !== "place";

    const leftCanvas = document.getElementById("cmp-canvas-left");
    const rightCanvas = document.getElementById("cmp-canvas-right");
    const verdict = document.getElementById("compare-verdict");

    if (!coh || !isComputedView()) {
      verdict.textContent = tr.compareEmptyHint;
      animateCrowd(leftCanvas, null, null, 100, true, "", 0.56);
      animateCrowd(rightCanvas, null, null, 100, false, "", 0.56);
      return;
    }

    let leftTitle = `${countryName(state.country)} (${state.birthYear})`;
    let rightTitle = "";
    let lLo = coh.l[state.scrubAge], lHi = coh.h[state.scrubAge];
    let rLo = null, rHi = null;

    if (state.cmpMode === "place" || state.cmpMode === "bench") {
      const targetIso = state.cmpMode === "bench" ? "JP" : state.cmpCountry;
      const otherCoh = getCohort(targetIso, state.birthYear);
      rightTitle = `${countryName(targetIso)} (${state.birthYear})`;
      if (otherCoh) {
        const idx = Math.min(state.scrubAge, otherCoh.l.length - 1);
        rLo = otherCoh.l[idx];
        rHi = otherCoh.h[idx];
        if (lHi < rLo) {
          const dLo = scaleVal(rLo - lHi, state.dotScale);
          const dHi = scaleVal(rHi - lLo, state.dotScale);
          verdict.textContent = tr.gapMsg(dLo, dHi, state.dotScale, countryName(targetIso));
        } else if (rHi < lLo) {
          const dLo = scaleVal(lLo - rHi, state.dotScale);
          const dHi = scaleVal(lHi - rLo, state.dotScale);
          verdict.textContent = tr.gapMsg(dLo, dHi, state.dotScale, countryName(state.country));
        } else {
          verdict.textContent = tr.overlapMsg;
        }
      } else {
        verdict.textContent = tr.cmpUnavailable(countryName(targetIso), state.birthYear);
      }
    } else {
      // 30 years earlier at same childhood age (age 5 or scrubbed age)
      const minYr = countryMinYear(state.country);
      const earlierYear = Math.max(minYr, state.birthYear - 30);
      const cmpAge = Math.min(5, state.scrubAge, REF_YEAR - state.birthYear);
      const earlierCoh = getCohort(state.country, earlierYear);
      leftTitle = `${countryName(state.country)} (${state.birthYear}, edad ${cmpAge})`;
      rightTitle = `${countryName(state.country)} (${earlierYear}, edad ${cmpAge})`;
      lLo = coh.l[cmpAge];
      lHi = coh.h[cmpAge];
      if (earlierCoh && earlierYear < state.birthYear) {
        rLo = earlierCoh.l[cmpAge];
        rHi = earlierCoh.h[cmpAge];
        if (rHi < lLo) {
          verdict.textContent = tr.timeProgressMsg(
            scaleVal(lLo - rHi, state.dotScale),
            scaleVal(lHi - rLo, state.dotScale),
            state.dotScale,
            earlierYear,
            state.birthYear
          );
        } else {
          verdict.textContent = tr.overlapMsg;
        }
      } else {
        verdict.textContent = tr.cmpUnavailable(countryName(state.country), state.birthYear - 30);
      }
    }

    document.getElementById("cmp-left-title").textContent = leftTitle;
    document.getElementById("cmp-right-title").textContent = rightTitle;
    document.getElementById("cmp-left-stat").textContent =
      tr.cmpStatRange(scaleVal(lLo, state.dotScale), scaleVal(lHi, state.dotScale), state.dotScale);
    document.getElementById("cmp-right-stat").textContent =
      rLo !== null
        ? tr.cmpStatRange(scaleVal(rLo, state.dotScale), scaleVal(rHi, state.dotScale), state.dotScale)
        : tr.abRange;

    animateCrowd(leftCanvas, lLo, lHi, Math.min(state.dotScale, 100), true, "", 0.56);
    animateCrowd(rightCanvas, rLo, rHi, Math.min(state.dotScale, 100), false, "", 0.56);
  }

  function renderFamily() {
    const tr = I18N[state.lang];
    const chips = document.getElementById("family-chips");
    chips.innerHTML = "";
    const palette = ["var(--alive)", "var(--subject)", "var(--compare)", "#2f855a", "#805ad5", "#b7791f"];

    state.family.forEach((m, idx) => {
      const chip = document.createElement("span");
      chip.className = "fam-chip";
      const dot = document.createElement("i");
      dot.className = "dot-key";
      dot.style.background = palette[idx % palette.length];
      chip.appendChild(dot);
      const txt = document.createElement("span");
      const lifeSpan = m.deathYear ? `${m.year}–${m.deathYear}` : `${m.year}`;
      txt.textContent = `${m.label} · ${lifeSpan} · ${countryName(m.country)}`;
      chip.appendChild(txt);
      if (state.family.length > 1) {
        const rm = document.createElement("button");
        rm.type = "button";
        rm.setAttribute("aria-label", tr.famRemoveAria(m.label));
        rm.textContent = "×";
        rm.addEventListener("click", () => {
          state.family.splice(idx, 1);
          track("family_member_removed");
          renderFamily();
        });
        chip.appendChild(rm);
      }
      chips.appendChild(chip);
    });

    // Shared calendar-year SVG (1899..=2026); pre-1950 Colombia segments are dashed.
    const svg = document.getElementById("family-svg");
    const ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";
    const W = 560, H = 230, padL = 44, padR = 64, padT = 18, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const FAMILY_MIN_YEAR = 1899;
    const RELIABLE_FROM = 1950;
    const xOf = (yr) => padL + ((yr - FAMILY_MIN_YEAR) / (REF_YEAR - FAMILY_MIN_YEAR)) * plotW;
    const yOf = (val) => padT + (1 - val / 1000) * plotH;

    for (const yr of [1900, 1925, 1950, 1975, 2000, 2026]) {
      const lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", String(xOf(yr)));
      lbl.setAttribute("y", String(H - 8));
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("font-size", "11");
      lbl.setAttribute("fill", "var(--ink-muted)");
      lbl.textContent = String(yr);
      svg.appendChild(lbl);
    }

    state.family.forEach((m, idx) => {
      const coh = getFamilyCohort(m.country, m.year);
      if (!coh) return;
      const col = palette[idx % palette.length];
      const maxAge = coh.m.length - 1;
      const splitAge = RELIABLE_FROM - m.year;
      const addCurve = (fromAge, toAge, width, opacity) => {
        const spans = [];
        if (m.year < RELIABLE_FROM && fromAge < splitAge) {
          spans.push([fromAge, Math.min(toAge, splitAge), true]);
          if (toAge > splitAge) spans.push([splitAge, toAge, false]);
        } else {
          spans.push([fromAge, toAge, false]);
        }
        for (const [a0, a1, dashed] of spans) {
          if (a1 < a0) continue;
          let d = "";
          for (let a = a0; a <= a1; a++) {
            d += `${a === a0 ? "M" : " L"} ${xOf(m.year + a)} ${yOf(coh.m[a])}`;
          }
          const p = document.createElementNS(ns, "path");
          p.setAttribute("d", d);
          p.setAttribute("fill", "none");
          p.setAttribute("stroke", col);
          p.setAttribute("stroke-width", width);
          if (opacity !== null) p.setAttribute("stroke-opacity", opacity);
          if (dashed) p.setAttribute("stroke-dasharray", "5 4");
          svg.appendChild(p);
        }
      };

      addCurve(0, maxAge, m.deathYear ? 1.8 : 2.4, m.deathYear ? "0.32" : null);

      let labelY = yOf(coh.m[coh.m.length - 1]);
      let labelText = m.label;
      if (m.deathYear) {
        const deathAge = Math.min(maxAge, Math.max(0, m.deathYear - m.year));
        addCurve(0, deathAge, 2.6, null);
        const mx = xOf(m.year + deathAge);
        const my = yOf(coh.m[deathAge]);
        const marker = document.createElementNS(ns, "circle");
        marker.setAttribute("cx", String(mx));
        marker.setAttribute("cy", String(my));
        marker.setAttribute("r", "4");
        marker.setAttribute("fill", col);
        marker.setAttribute("stroke", "var(--surface)");
        marker.setAttribute("stroke-width", "1.8");
        svg.appendChild(marker);
        labelY = my;
        labelText = `${m.label} †${m.deathYear}`;
      }
      const lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", String(W - 4));
      lbl.setAttribute("y", String(labelY + 4));
      lbl.setAttribute("text-anchor", "end");
      lbl.setAttribute("font-size", "10.5");
      lbl.setAttribute("font-weight", "600");
      lbl.setAttribute("fill", col);
      lbl.textContent = labelText;
      svg.appendChild(lbl);
    });

    // Update static WhatsApp preview card mock
    const lead = state.family[0] || { label: state.subjectLabel, year: state.birthYear, country: state.country };
    const leadCoh = getFamilyCohort(lead.country, lead.year);
    const brand = document.getElementById("brand-title").textContent;
    document.getElementById("wa-card-kicker").textContent = tr.waFamilyKicker(brand, countryName(lead.country), lead.year);
    document.getElementById("wa-card-big").textContent = leadCoh
      ? tr.waFamilyBig(leadCoh.l[leadCoh.l.length - 1], leadCoh.h[leadCoh.h.length - 1], 1000)
      : tr.waFamilyPlaceholder;
    document.getElementById("wa-card-sub").textContent =
      tr.waFamilySub(state.family.map((f) => `${f.label} (${f.year}${f.deathYear ? "–" + f.deathYear : ""})`).join(" · "));
    document.getElementById("wa-meta-title").textContent = `${brand} — ${countryName(lead.country)} ${lead.year}`;
    document.getElementById("wa-meta-desc").textContent = tr.waMetaDesc;
  }

  function renderNotables() {
    const tr = I18N[state.lang];
    document.getElementById("notables-policy").textContent = tr.notablesPolicy;
    document.getElementById("lbl-living-peers").textContent = tr.livingHead;
    document.getElementById("lbl-deceased-peers").textContent = tr.deceasedHead;

    const currentAge = REF_YEAR - state.birthYear;
    const under21 = document.getElementById("notables-under21");
    const groups = document.getElementById("notables-groups");
    if (currentAge < 21) {
      under21.hidden = false;
      under21.textContent = tr.under21;
      groups.hidden = true;
      return;
    }
    under21.hidden = true;
    groups.hidden = false;

    // Prioritize matching country within ±2 years; transparently show broader illustrative peers if sparse in this small Phase 0 sample
    const inWindow = SAMPLE_NOTABLES.filter((p) => Math.abs(p.birth - state.birthYear) <= 2);
    const matches = inWindow.filter((p) => p.country === state.country);
    const pool = matches.length >= 2 ? matches : inWindow.length > 0 ? inWindow : SAMPLE_NOTABLES.filter((p) => p.country === state.country).slice(0, 4);

    const living = pool.filter((p) => p.living);
    const deceased = pool.filter((p) => !p.living && p.age >= 21 && p.age <= state.scrubAge);

    const renderList = (elId, items, isDeceased) => {
      const container = document.getElementById(elId);
      container.innerHTML = "";
      if (items.length === 0) {
        const p = document.createElement("p");
        p.className = "subtle-note";
        p.textContent = tr.notablesEmpty;
        container.appendChild(p);
        return;
      }
      for (const person of items) {
        const card = document.createElement("article");
        card.className = "notable-card";
        const badgeScope = person.country === state.country ? person.region : tr.notablesInternational(countryName(person.country));
        const lifeLine = isDeceased
          ? tr.notableLifeDeceased(person.birth, person.death, person.age)
          : tr.notableLifeLiving(person.birth, REF_YEAR - person.birth);
        card.innerHTML = `
          <div class="medallion ${isDeceased ? "deceased" : ""}" aria-hidden="true">${person.initials}</div>
          <div class="notable-meta">
            <strong>${person.name}</strong>
            <span class="notable-sub">${person.field} · ${badgeScope}</span>
            <span class="notable-sub">${lifeLine}</span>
          </div>
          <div class="notable-actions">
            <a class="small-link-btn" href="${person.wiki}" target="_blank" rel="noopener noreferrer">Wikipedia</a>
            <button type="button" class="small-link-btn report-btn">${tr.reportBtn}</button>
          </div>
        `;
        card.querySelector(".report-btn").addEventListener("click", (e) => {
          e.target.textContent = "✓";
          e.target.title = tr.reportedMsg;
          track("notable_report_clicked");
          const sr = document.getElementById("sr-status");
          if (sr) sr.textContent = tr.reportedMsg;
        });
        container.appendChild(card);
      }
    };

    renderList("living-list", living, false);
    renderList("deceased-list", deceased, true);
  }

  function historyEventsForCountry(iso2) {
    return (iso2 === "CO" ? HISTORY_EVENTS_CO : []).concat(HISTORY_EVENTS_GLOBAL);
  }

  function pickLocalized(values, lang) {
    return values[lang] || values.es || values.en || "";
  }

  // Native radial/hierarchical mind map inspired by Lyra UI lr-mind-map: root → categories → events,
  // with drill-down detail + source links, plus a parallel accessible list and keyboard-operable buttons.
  function renderHistory() {
    const panel = document.getElementById("panel-history");
    if (!panel || state.activeTab !== "history") return;
    const tr = I18N[state.lang];
    const events = historyEventsForCountry(state.country);
    if (state.historySelectedEvent && !events.some((e) => e.id === state.historySelectedEvent)) {
      state.historySelectedEvent = null;
    }
    document.getElementById("history-intro").textContent = tr.historyIntro;
    document.getElementById("history-note").textContent = state.country === "CO" ? tr.historyNoteCO : tr.historyNoteGlobal;
    document.getElementById("history-list-summary").textContent = tr.historyListSummary;
    document.getElementById("fb-q-history").textContent = tr.fbQHistory;
    document.getElementById("fb-btn-history").textContent = tr.fbBtnHistory;

    const map = document.getElementById("history-mindmap");
    const detail = document.getElementById("history-detail");
    const listBody = document.getElementById("history-list-body");
    map.innerHTML = "";
    listBody.innerHTML = "";
    detail.hidden = true;
    detail.innerHTML = "";

    const isMobile = typeof window.matchMedia === "function" && window.matchMedia("(max-width: 760px)").matches;
    map.classList.toggle("mindmap-mobile", isMobile);
    const ns = "http://www.w3.org/2000/svg";
    const CW = 1000, CH = 560, cx = CW / 2, cy = CH / 2;
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "mindmap-links");
    svg.setAttribute("viewBox", `0 0 ${CW} ${CH}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("preserveAspectRatio", "none");
    map.appendChild(svg);

    const place = (node, x, y) => {
      if (isMobile) return { x, y };
      const xPct = Math.max(11, Math.min(89, (x / CW) * 100));
      const yPct = Math.max(9, Math.min(91, (y / CH) * 100));
      node.style.left = `${xPct.toFixed(2)}%`;
      node.style.top = `${yPct.toFixed(2)}%`;
      return { x: (xPct / 100) * CW, y: (yPct / 100) * CH };
    };
    const addLink = (x1, y1, x2, y2, cls, cat) => {
      const path = document.createElementNS(ns, "path");
      const mx = (x1 + x2) / 2;
      path.setAttribute("d", `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`);
      path.setAttribute("class", cls);
      path.setAttribute("data-cat", cat);
      svg.appendChild(path);
    };

    const presentCats = HISTORY_CATEGORY_ORDER.filter((cat) => events.some((e) => e.category === cat));
    const rootNode = document.createElement("div");
    rootNode.className = "mm-node mm-root";
    if (!isMobile) {
      rootNode.style.left = "50%";
      rootNode.style.top = "50%";
    }
    const rootTitle = document.createElement("span");
    rootTitle.textContent = `${countryName(state.country)} · ${state.birthYear}`;
    const rootSub = document.createElement("span");
    rootSub.className = "mm-root-sub";
    rootSub.textContent = tr.historyRootSub(state.birthYear);
    rootNode.appendChild(rootTitle);
    rootNode.appendChild(rootSub);
    map.appendChild(rootNode);

    const listRoot = document.createElement("ul");
    listRoot.className = "history-list";

    presentCats.forEach((cat, ci) => {
      const catEvents = events.filter((e) => e.category === cat).sort((a, b) => a.year - b.year);
      const angle = presentCats.length === 1 ? 0 : -Math.PI / 2 + (ci * 2 * Math.PI) / presentCats.length;
      const catX = cx + Math.cos(angle) * 215;
      const catY = cy + Math.sin(angle) * 150;
      const expanded = state.historyExpanded[cat] !== false;
      const catLabel = tr[`historyCat_${cat}`] || cat;

      const catNode = document.createElement("button");
      catNode.type = "button";
      catNode.className = "mm-node mm-cat";
      catNode.dataset.cat = cat;
      catNode.setAttribute("aria-expanded", String(expanded));

      const disclosure = document.createElement("span");
      disclosure.className = "mm-disclosure";
      disclosure.setAttribute("aria-hidden", "true");
      disclosure.textContent = expanded ? "−" : "+";
      const labelSpan = document.createElement("span");
      labelSpan.textContent = catLabel;
      const countSpan = document.createElement("span");
      countSpan.className = "mm-count";
      countSpan.textContent = String(catEvents.length);
      const srHint = document.createElement("span");
      srHint.className = "sr-only";
      srHint.textContent = `: ${expanded ? tr.historyCollapse : tr.historyExpand}`;
      catNode.append(disclosure, labelSpan, countSpan, srHint);
      const catPos = place(catNode, catX, catY);
      if (!isMobile) addLink(cx, cy, catPos.x, catPos.y, "mm-link-cat", cat);
      catNode.addEventListener("click", () => {
        state.historyExpanded[cat] = !(state.historyExpanded[cat] !== false);
        track(`history_category_toggled:${cat}`);
        renderHistory();
        const nextBtn = map.querySelector(`.mm-cat[data-cat="${cat}"]`);
        if (nextBtn) nextBtn.focus();
      });
      map.appendChild(catNode);

      const liCat = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = `${catLabel} (${catEvents.length})`;
      liCat.appendChild(strong);
      const ul = document.createElement("ul");
      if (expanded) {
        const n = catEvents.length;
        const radialX = Math.cos(angle);
        const radialY = Math.sin(angle);
        const tangentX = -Math.sin(angle);
        const tangentY = Math.cos(angle);
        catEvents.forEach((ev, ei) => {
          const offset = (ei - (n - 1) / 2) * 200;
          const evX = catPos.x + radialX * 140 + tangentX * offset;
          const evY = catPos.y + radialY * 105 + tangentY * offset;
          const evNode = document.createElement("button");
          evNode.type = "button";
          evNode.className = "mm-node mm-event";
          evNode.dataset.cat = cat;
          evNode.dataset.eventId = ev.id;
          evNode.setAttribute("aria-pressed", String(state.historySelectedEvent === ev.id));
          const yearEl = document.createElement("span");
          yearEl.className = "mm-event-year";
          yearEl.textContent = String(ev.year);
          const titleEl = document.createElement("span");
          titleEl.textContent = pickLocalized(ev.title, state.lang);
          evNode.append(yearEl, titleEl);
          const evPos = place(evNode, evX, evY);
          if (!isMobile) addLink(catPos.x, catPos.y, evPos.x, evPos.y, "mm-link-event", cat);
          evNode.addEventListener("click", () => {
            state.historySelectedEvent = ev.id;
            track(`history_event_opened:${ev.id}`);
            renderHistory();
            const fresh = map.querySelector(`[data-event-id="${ev.id}"]`);
            if (fresh) fresh.focus();
            const det = document.getElementById("history-detail");
            if (det) det.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
          });
          map.appendChild(evNode);

          const li = document.createElement("li");
          li.textContent = `${ev.year} — ${pickLocalized(ev.title, state.lang)}. `;
          const srcLink = document.createElement("a");
          srcLink.href = pickLocalized(ev.source.urls, state.lang);
          srcLink.target = "_blank";
          srcLink.rel = "noopener noreferrer";
          srcLink.textContent = ev.source.label;
          li.appendChild(srcLink);
          ul.appendChild(li);
        });
      }
      liCat.appendChild(ul);
      listRoot.appendChild(liCat);
    });
    listBody.appendChild(listRoot);

    const selected = events.find((e) => e.id === state.historySelectedEvent);
    if (selected) {
      const sTitle = pickLocalized(selected.title, state.lang);
      const sSum = pickLocalized(selected.summary, state.lang);
      const srcUrl = pickLocalized(selected.source.urls, state.lang);
      const relAge = selected.year < state.birthYear
        ? tr.historyBeforeBirth(selected.year)
        : tr.historyAtAge(selected.year - state.birthYear, selected.year);
      detail.hidden = false;
      const head = document.createElement("div");
      head.className = "history-detail-head";
      const h4 = document.createElement("h4");
      h4.textContent = sTitle;
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btn-secondary";
      closeBtn.textContent = tr.historyDetailClose;
      closeBtn.addEventListener("click", () => {
        state.historySelectedEvent = null;
        renderHistory();
      });
      head.append(h4, closeBtn);
      const meta = document.createElement("p");
      meta.className = "history-detail-meta";
      meta.textContent = `${selected.year} · ${tr[`historyCat_${selected.category}`] || selected.category} · ${relAge}`;
      const sum = document.createElement("p");
      sum.textContent = sSum;
      const src = document.createElement("p");
      src.className = "subtle-note";
      src.textContent = `${tr.historySource}: `;
      const link = document.createElement("a");
      link.href = srcUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = selected.source.label;
      src.appendChild(link);
      detail.append(head, meta, sum, src);
    }
  }

  function renderAll() {
    const tr = I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.title = tr.pageTitle;
    if (!state.customBrand) {
      document.getElementById("brand-title").textContent = tr.brandName;
    }
    document.getElementById("region-bar-label").textContent = tr.regionBarLabel;
    document.getElementById("footer-credits").textContent = tr.footerCredits;
    document.getElementById("open-sources-link").textContent = tr.sourcesLink;
    document.getElementById("edition-badge").textContent = tr.edition;
    document.getElementById("header-feedback-btn").textContent = tr.feedbackBtn;
    document.getElementById("main-question").textContent = tr.heroQ;
    document.getElementById("hero-sub").textContent = tr.heroSub;
    document.getElementById("lbl-birth-year").textContent = tr.birthYear;
    document.getElementById("lbl-place-search").textContent = tr.placeSearch;
    document.getElementById("place-search").placeholder = tr.placePh;
    document.getElementById("map-caption").textContent = tr.mapCaption;
    document.getElementById("lbl-legend-low").textContent = tr.low;
    document.getElementById("lbl-legend-high").textContent = tr.high;
    document.documentElement.setAttribute("data-theme", state.theme);
    const themeLinearBtn = document.getElementById("btn-theme-linear");
    const themeShadcnBtn = document.getElementById("btn-theme-shadcn");
    const themeClaudeBtn = document.getElementById("btn-theme-claude");
    if (themeLinearBtn) {
      themeLinearBtn.setAttribute("aria-label", tr.themeLinearAria);
      themeLinearBtn.title = tr.themeLinearAria;
    }
    if (themeShadcnBtn) {
      themeShadcnBtn.setAttribute("aria-label", tr.themeShadcnAria);
      themeShadcnBtn.title = tr.themeShadcnAria;
    }
    if (themeClaudeBtn) {
      themeClaudeBtn.setAttribute("aria-label", tr.themeClaudeAria);
      themeClaudeBtn.title = tr.themeClaudeAria;
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", state.theme === "linear" ? "#08090a" : state.theme === "projector" ? "#ffffff" : state.theme === "claude" ? "#faf9f5" : "#fafafa");
    document.getElementById("btn-scale-1000").textContent = tr.scale1000;
    document.getElementById("btn-scale-100").textContent = tr.scale100;
    document.getElementById("lbl-subject-dot").textContent = tr.subjectDot;
    document.getElementById("open-provenance-btn").textContent = tr.provenanceBtn;
    document.getElementById("share-result-btn").textContent = tr.shareBtn;
    document.getElementById("res-share-copy").textContent = tr.shareCopyLink;
    document.getElementById("lbl-scrub").textContent = tr.lblScrub;
    document.getElementById("leg-subject").textContent = state.subjectLabel || tr.defaultSubject;
    document.getElementById("leg-alive").textContent = tr.legAlive;
    document.getElementById("leg-uncertain").textContent = tr.legUncertain;
    document.getElementById("leg-departed").textContent = tr.legDeparted;
    document.getElementById("lbl-a11y-table").textContent = tr.a11yTable;
    document.getElementById("th-cat").textContent = tr.thCat;
    document.getElementById("th-val").textContent = tr.thVal(state.dotScale);
    document.getElementById("lbl-timeline-title").textContent = tr.timelineTitle;
    document.getElementById("play-timeline-btn").textContent = state.playing ? tr.pause : tr.play;
    document.getElementById("lbl-coverage").textContent = tr.coverageTitle;
    document.getElementById("leg-stripe-est").textContent = tr.stripeEst;
    document.getElementById("leg-stripe-proj").textContent = tr.stripeProj;
    document.getElementById("leg-stripe-model").textContent = tr.stripeModel;
    document.getElementById("disclosure-note").textContent = tr.disclosure;
    document.getElementById("tab-compare").textContent = tr.tabCompare;
    document.getElementById("tab-family").textContent = tr.tabFamily;
    document.getElementById("tab-history").textContent = tr.tabHistory;
    document.getElementById("tab-notables").textContent = tr.tabNotables;
    document.getElementById("tab-widget").textContent = tr.tabWidget;
    document.getElementById("fb-q-map").textContent = tr.fbQMap;
    document.getElementById("fb-btn-map").textContent = tr.fbBtnMap;
    document.getElementById("fb-btn-crowd").textContent = tr.fbBtnCrowd;
    document.getElementById("fb-q-timeline").textContent = tr.fbQTimeline;
    document.getElementById("fb-btn-timeline").textContent = tr.fbBtnTimeline;
    document.getElementById("fb-q-compare").textContent = tr.fbQCompare;
    document.getElementById("fb-btn-compare").textContent = tr.fbBtnCompare;
    document.getElementById("fb-btn-family").textContent = tr.fbBtnFamily;
    document.getElementById("fb-q-notables").textContent = tr.fbQNotables;
    document.getElementById("fb-btn-notables").textContent = tr.fbBtnNotables;
    document.getElementById("fb-btn-widget").textContent = tr.fbBtnWidget;
    document.getElementById("fb-btn-general").textContent = tr.fbBtnGeneral;
    document.getElementById("wc-preview-btn").textContent = tr.wcPreviewBtn;
    document.getElementById("wc-copy-link-btn").textContent = tr.wcCopyLink;
    document.getElementById("wc-copy-iframe-btn").textContent = tr.wcCopyIframe;
    document.getElementById("wc-share-lbl").textContent = tr.wcShareLbl;
    document.getElementById("wc-share-mail").textContent = tr.wcShareMail;
    document.getElementById("wc-share-native").textContent = tr.wcShareNative;
    document.getElementById("header-support-btn").textContent = tr.supportBtn;
    document.getElementById("wp-support-btn").textContent = tr.supportBtn;
    document.getElementById("footer-support-btn").textContent = tr.supportFooterBtn;
    document.getElementById("support-dialog-title").textContent = tr.supportTitle;
    document.getElementById("close-support-btn").textContent = tr.supportClose;
    document.getElementById("support-intro").textContent = tr.supportIntro;
    document.getElementById("support-tax-note").textContent = tr.supportTax;
    tr.supCards.forEach(([title, desc], idx) => {
      document.getElementById(`sup-c${idx + 1}-title`).textContent = title;
      document.getElementById(`sup-c${idx + 1}-desc`).textContent = desc;
    });
    document.getElementById("copy-family-link").textContent = tr.copyFamLink;
    document.getElementById("subject-label-input").value = state.subjectLabel;
    document.getElementById("cmp-btn-place").textContent = tr.cmpPlace;
    document.getElementById("cmp-btn-time").textContent = tr.cmpTime;
    document.getElementById("cmp-btn-bench").textContent = tr.cmpBench;
    document.getElementById("lbl-cmp-country").textContent = tr.cmpWith;
    document.getElementById("footer-grief").textContent = tr.footerGrief;
    document.getElementById("footer-gate-note").textContent = tr.footerGatePending;
    document.getElementById("footer-experimental-note").textContent = tr.footerExperimentalNote;
    document.getElementById("close-request-btn").textContent = tr.requestBack;
    document.getElementById("req-github-link").textContent = tr.reqGithub;
    document.getElementById("req-csv-link").textContent = tr.reqCsv;
    document.getElementById("variants-title-lbl").textContent = tr.variantsTitle;
    document.getElementById("variants-voice-lbl").textContent = tr.variantsVoice;
    document.getElementById("variants-iqr-lbl").textContent = tr.variantsIqr;
    const vThird = document.querySelector('#variant-voice option[value="third"]');
    const vFirst = document.querySelector('#variant-voice option[value="first"]');
    if (vThird) vThird.textContent = tr.variantsVoiceThird;
    if (vFirst) vFirst.textContent = tr.variantsVoiceFirst;
    document.getElementById("wa-eyebrow-lbl").textContent = tr.waEyebrow;
    document.getElementById("family-intro").innerHTML = tr.familyIntro;
    document.getElementById("family-estimate-note").textContent = tr.familyEstimateNote;
    document.getElementById("fam-label").placeholder = tr.famLabelPh;
    document.getElementById("fam-year").setAttribute("aria-label", tr.famYearAria);
    const famDeathInput = document.getElementById("fam-death-year");
    if (famDeathInput) {
      famDeathInput.placeholder = tr.famDeathPh;
      famDeathInput.setAttribute("aria-label", tr.famDeathAria);
    }
    document.getElementById("fam-country").setAttribute("aria-label", tr.famCountryAria);
    document.getElementById("fam-add-btn").textContent = tr.famAddBtn;
    document.getElementById("wc-intro").innerHTML = tr.wcIntro;
    document.getElementById("wc-lbl-kind").textContent = tr.wcLblKind;
    document.getElementById("wc-kind").options[0].textContent = tr.wcKindGuess;
    document.getElementById("wc-kind").options[1].textContent = tr.wcKindProgress;
    document.getElementById("wc-lbl-country").textContent = tr.wcLblCountry;
    document.getElementById("wc-lbl-year").textContent = tr.wcLblYear;
    document.getElementById("wc-lbl-to").textContent = tr.wcLblTo;
    document.getElementById("wc-to").placeholder = tr.wcToPh;
    document.getElementById("wc-lbl-msg").textContent = tr.wcLblMsg;
    document.getElementById("wc-msg").placeholder = tr.wcMsgPh;
    document.getElementById("wc-url-lbl").textContent = tr.wcUrlLabel;
    document.getElementById("wc-preview-eyebrow").textContent = tr.wcPreviewEyebrow;
    document.getElementById("wc-preview-hint").textContent = tr.wcPreviewHint;
    document.getElementById("wp-disclosure").textContent = tr.wpDisclosure;
    document.getElementById("wp-guess-label").textContent = tr.wpGuessLabel;
    document.getElementById("wp-bar-guess-lbl").textContent = tr.wpBarGuess;
    document.getElementById("wp-bar-real-lbl").textContent = tr.wpBarReal;
    document.getElementById("dialog-title").textContent = tr.dialogTitle;
    document.getElementById("close-dialog-btn").textContent = tr.dialogClose;
    document.getElementById("fb-dialog-title").textContent = tr.fbDialogTitle;
    document.getElementById("close-fb-btn").textContent = tr.fbClose;
    document.getElementById("fb-lbl-role").textContent = tr.fbLblRole;
    document.getElementById("fb-lbl-signal").textContent = tr.fbLblSignal;
    document.getElementById("fb-lbl-dots").textContent = tr.fbLblDots;
    document.getElementById("fb-lbl-comment").textContent = tr.fbLblComment;
    document.getElementById("fb-comment").placeholder = tr.fbCommentPh;
    document.getElementById("fb-lbl-json").textContent = tr.fbLblJson;
    document.getElementById("fb-github-btn").textContent = tr.fbGithubBtn;
    document.getElementById("fb-copy-btn").textContent = tr.fbCopyBtn;
    document.getElementById("fb-save-local-btn").textContent = tr.fbSaveBtn;
    document.getElementById("download-session-fb-btn").textContent = tr.fbDownloadBtn;
    for (const [selId, labels] of [["fb-role", tr.fbRoleOpts], ["fb-signal", tr.fbSignalOpts], ["fb-dots-pref", tr.fbDotsOpts]]) {
      const sel = document.getElementById(selId);
      for (let i = 0; i < sel.options.length && i < labels.length; i += 1) sel.options[i].textContent = labels[i];
    }

    // Keep state consistent with per-country supported years (Colombia has a 1935–1949 backcast).
    const minYear = countryMinYear(state.country);
    if (state.birthYear < minYear) state.birthYear = minYear;
    if (state.birthYear > 2025) state.birthYear = 2025;
    const maxAge = REF_YEAR - state.birthYear;
    if (state.scrubAge > maxAge) state.scrubAge = maxAge;
    if (state.scrubAge < 0) state.scrubAge = 0;

    // Sync birth year controls
    const yearRange = document.getElementById("birth-year-range");
    yearRange.min = String(minYear);
    yearRange.value = String(state.birthYear);
    const preset1938 = document.getElementById("preset-1938");
    if (preset1938) preset1938.hidden = state.country !== "CO";
    document.getElementById("birth-year-out").textContent = String(state.birthYear);
    document.getElementById("age-chip").textContent = tr.ageChip(REF_YEAR - state.birthYear);

    // Regional road-map note (Admin-1 curves are not computed in this preview)
    const regionBar = document.getElementById("region-bar");
    if ((state.country === "CO" || state.country === "US") && !state.unsupported) {
      regionBar.hidden = false;
      document.getElementById("region-roadmap-note").textContent = tr.regionRoadmap;
    } else {
      regionBar.hidden = true;
    }

    // Unsupported country sheet (honest links only — no fake form or email capture)
    const reqSheet = document.getElementById("request-sheet");
    if (state.unsupported) {
      reqSheet.hidden = false;
      document.getElementById("request-title").textContent = tr.requestTitle;
      document.getElementById("request-desc").textContent = tr.unsupportedDesc(state.unsupported.name);
      const gh = document.getElementById("req-github-link");
      const ghBody = `Country: ${state.unsupported.name} (${state.unsupported.iso2})\n\nWhy this country matters to me:\n`;
      gh.href =
        "https://github.com/Ruta-Astuta/survivors/issues/new?template=feature_request.yml&title=" +
        encodeURIComponent(`[Country request] ${state.unsupported.name} (${state.unsupported.iso2})`) +
        "&body=" +
        encodeURIComponent(ghBody);
      const csvLink = document.getElementById("req-csv-link");
      csvLink.href = "https://github.com/Ruta-Astuta/survivors/blob/main/data/curation/country_submission_schema.md";
    } else {
      reqSheet.hidden = true;
    }

    // Populate compare/family/widget-creator selects cleanly
    for (const selId of ["cmp-country-select", "fam-country", "wc-country"]) {
      const sel = document.getElementById(selId);
      const prev =
        selId === "cmp-country-select"
          ? state.cmpCountry
          : selId === "wc-country"
          ? state.widgetCreator.country
          : sel.value || state.country;
      sel.innerHTML = "";
      for (const iso2 of Object.keys(DATA.countries)) {
        const opt = document.createElement("option");
        opt.value = iso2;
        opt.textContent = countryName(iso2);
        sel.appendChild(opt);
      }
      sel.value = prev;
    }
    syncFamilyYearBounds(true);

    // Cohort headline + crowd + a11y table
    const coh = getCohort(state.country, state.birthYear);
    const place = activePlaceLabel();
    const headlineEl = document.getElementById("cohort-headline");
    const sublineEl = document.getElementById("cohort-subline");
    const tbody = document.getElementById("a11y-table-body");

    if (coh && isComputedView()) {
      const lo = scaleVal(coh.l[state.scrubAge], state.dotScale);
      const hi = scaleVal(coh.h[state.scrubAge], state.dotScale);
      headlineEl.textContent =
        state.voice === "first"
          ? tr.headlineFirst(state.dotScale, place, state.birthYear, lo, hi)
          : tr.headlineThird(state.dotScale, place, state.birthYear, lo, hi);
      const age5Idx = Math.min(5, coh.m.length - 1);
      sublineEl.textContent = tr.sublineAge5(scaleVal(coh.m[age5Idx], state.dotScale), state.dotScale);

      animateCrowd(document.getElementById("crowd-canvas"), coh.l[state.scrubAge], coh.h[state.scrubAge], state.dotScale, true, state.subjectLabel);

      const depCount = Math.max(0, state.dotScale - hi);
      const uncCount = Math.max(0, hi - lo);
      tbody.innerHTML = `
        <tr><td>${tr.legAlive} (${state.subjectLabel})</td><td>${fmt(lo, state.lang)}</td></tr>
        <tr><td>${tr.legUncertain}</td><td>${fmt(uncCount, state.lang)}</td></tr>
        <tr><td>${tr.legDeparted}</td><td>${fmt(depCount, state.lang)}</td></tr>
      `;
    } else {
      headlineEl.textContent = tr.headlinePlaceholder(state.dotScale, place, state.birthYear);
      sublineEl.textContent = tr.placeholderSubline;
      animateCrowd(document.getElementById("crowd-canvas"), null, null, state.dotScale, true, state.subjectLabel);
      tbody.innerHTML = `<tr><td>${tr.legAlive}</td><td>${tr.abRange}</td></tr>`;
    }

    announceHeadline(headlineEl.textContent || "");
    renderAtlas();
    renderTimeline(coh);
    renderTimelineHighlights();
    renderCompare(coh);
    renderFamily();
    renderHistory();
    renderNotables();
    renderWidgetCreator();
    renderWidgetPlayer();
    syncButtons();
    syncShareLinks();
    scheduleUrlSync();
  }

  function widgetQuestionText(cfg) {
    const place = countryName(cfg.country);
    if (cfg.kind === "progress") {
      const yrNow = Math.max(countryMinYear(cfg.country) + 30, cfg.year);
      if (state.lang === "pt") {
        return `De cada 1.000 bebês nascidos em ${place} em ${yrNow}, quantos você acha que chegaram aos 5 anos de idade?`;
      }
      if (state.lang === "en") {
        return `Of every 1,000 babies born in ${place} in ${yrNow}, how many do you think reached age 5?`;
      }
      return `De cada 1.000 bebés nacidos en ${place} en ${yrNow}, ¿cuántos crees que llegaron a cumplir 5 años?`;
    }
    if (state.lang === "pt") {
      return `De cada 1.000 bebês nascidos em ${place} em ${cfg.year}, quantos você acha que continuam aqui em ${REF_YEAR}?`;
    }
    if (state.lang === "en") {
      return `Of every 1,000 babies born in ${place} in ${cfg.year}, how many do you think are still here in ${REF_YEAR}?`;
    }
    return `De cada 1.000 bebés nacidos en ${place} en ${cfg.year}, ¿cuántos crees que siguen aquí en ${REF_YEAR}?`;
  }

  function renderWidgetCreator() {
    const cfg = state.widgetCreator;
    const baseUrl = window.location.origin + window.location.pathname;
    const shareUrl = baseUrl + encodeWidgetHash(cfg, false);
    const tr = I18N[state.lang];

    document.getElementById("wc-kind").value = cfg.kind;
    document.getElementById("wc-year").value = String(cfg.year);
    document.getElementById("wc-generated-url").value = shareUrl;

    const greetEl = document.getElementById("wc-preview-greeting");
    const cleanTo = sanitizePlainText(cfg.to, 24);
    const cleanMsg = sanitizePlainText(cfg.msg, 80);
    if (cleanTo || cleanMsg) {
      greetEl.hidden = false;
      greetEl.textContent = cleanTo && cleanMsg ? `${cleanTo}: «${cleanMsg}»` : cleanTo ? `${tr.wpPara} ${cleanTo}` : `«${cleanMsg}»`;
    } else {
      greetEl.hidden = true;
    }
    const qText = widgetQuestionText(cfg);
    document.getElementById("wc-preview-question").textContent = qText;

    // Platform direct-share links (pure standard intent URLs, zero third-party SDKs)
    const shareText = cleanTo ? `${cleanTo}: ${qText}` : qText;
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);
    const encodedBoth = encodeURIComponent(`${shareText}\n${shareUrl}`);
    document.getElementById("wc-share-wa").href = `https://wa.me/?text=${encodedBoth}`;
    document.getElementById("wc-share-tg").href = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
    document.getElementById("wc-share-x").href = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
    document.getElementById("wc-share-fb").href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    document.getElementById("wc-share-mail").href = `mailto:?subject=${encodeURIComponent(document.getElementById("brand-title").textContent)}&body=${encodedBoth}`;
    const nativeBtn = document.getElementById("wc-share-native");
    nativeBtn.hidden = !(navigator.share && typeof navigator.share === "function");
  }

  function renderWidgetPlayer() {
    const stage = document.getElementById("widget-player-stage");
    const w = state.activeWidget;
    if (!w) {
      stage.hidden = true;
      return;
    }
    stage.hidden = false;
    const tr = I18N[state.lang];

    const greetEl = document.getElementById("wp-greeting");
    if (w.to || w.msg) {
      greetEl.hidden = false;
      greetEl.textContent = w.to && w.msg ? `${tr.wpHola} ${w.to} — «${w.msg}»` : w.to ? `${tr.wpHola} ${w.to}` : `«${w.msg}»`;
    } else {
      greetEl.hidden = true;
    }

    document.getElementById("wp-question").textContent = widgetQuestionText(w);
    document.getElementById("wp-sub").textContent = w.kind === "progress" ? tr.wpSubProgress : tr.wpSubGuess;

    const slider = document.getElementById("wp-guess-slider");
    slider.value = String(w.guess);
    document.getElementById("wp-guess-out").textContent = fmt(w.guess, state.lang);

    const guessBox = document.getElementById("wp-guess-box");
    const revealBox = document.getElementById("wp-reveal-box");
    guessBox.hidden = w.revealed;
    revealBox.hidden = !w.revealed;

    if (!w.revealed) return;

    const targetYear = w.kind === "progress" ? Math.max(countryMinYear(w.country) + 30, w.year) : w.year;
    const coh = getCohort(w.country, targetYear);
    if (!coh) return;

    const idx = w.kind === "progress" ? Math.min(5, coh.l.length - 1) : coh.l.length - 1;
    const lo = coh.l[idx];
    const hi = coh.h[idx];
    const mid = coh.m[idx];

    let verdict = "";
    if (w.guess < lo) {
      verdict = tr.wpVerdictLow(lo, hi, w.guess);
    } else if (w.guess > hi) {
      verdict = tr.wpVerdictHigh(lo, hi, w.guess);
    } else {
      verdict = tr.wpVerdictWithin(lo, hi, w.guess);
    }
    document.getElementById("wp-verdict").textContent = verdict;
    document.getElementById("wp-bar-guess-fill").style.width = `${(w.guess / 10).toFixed(1)}%`;
    document.getElementById("wp-bar-guess-val").textContent = `${fmt(w.guess, state.lang)} / ${fmt(1000, state.lang)}`;
    document.getElementById("wp-bar-real-fill").style.width = `${(mid / 10).toFixed(1)}%`;
    document.getElementById("wp-bar-real-val").textContent = `${fmt(lo, state.lang)}–${fmt(hi, state.lang)}`;

    animateCrowd(document.getElementById("wp-crowd-canvas"), lo, hi, 100, true, w.to || tr.defaultSubject, 0.46);

    if (w.kind === "progress") {
      const earlier = getCohort(w.country, targetYear - 30);
      const e5 = earlier ? earlier.m[Math.min(5, earlier.m.length - 1)] : null;
      document.getElementById("wp-real-note").textContent = e5
        ? tr.wpNoteProgress(e5, targetYear - 30, countryName(w.country), 1000)
        : tr.wpNoteProgressFallback;
    } else {
      document.getElementById("wp-real-note").textContent = tr.wpNoteGuess(countryName(w.country), w.year);
    }
  }

  function syncButtons() {
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
    document.querySelectorAll("[data-theme-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeBtn === state.theme)));
    document.querySelectorAll("[data-dot-scale]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.dotScale) === state.dotScale)));
    document.querySelectorAll("[data-cmp-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cmpMode === state.cmpMode)));
    document.querySelectorAll("[data-preset-year]").forEach((b) => b.classList.toggle("active", Number(b.dataset.presetYear) === state.birthYear));
    for (const tab of ["compare", "family", "history", "notables", "widget"]) {
      const btn = document.getElementById("tab-" + tab);
      const pnl = document.getElementById("panel-" + tab);
      const active = state.activeTab === tab;
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
      pnl.hidden = !active;
    }
  }

  function bindEvents() {
    document.querySelectorAll("[data-lang]").forEach((b) =>
      b.addEventListener("click", () => {
        const prevDefault = I18N[state.lang].defaultSubject;
        state.lang = b.dataset.lang;
        if (state.subjectLabel === prevDefault) {
          state.subjectLabel = I18N[state.lang].defaultSubject;
        }
        track(`lang_changed:${state.lang}`);
        renderAll();
      })
    );
    document.querySelectorAll("[data-theme-btn]").forEach((b) =>
      b.addEventListener("click", () => {
        state.theme = b.dataset.themeBtn;
        document.documentElement.setAttribute("data-theme", state.theme);
        resetCrowdAnimation();
        track(`theme_changed:${state.theme}`);
        renderAll();
      })
    );
    document.querySelectorAll("[data-dot-scale]").forEach((b) =>
      b.addEventListener("click", () => {
        state.dotScale = Number(b.dataset.dotScale);
        track(`dot_scale_selected:${state.dotScale}`);
        renderAll();
      })
    );
    document.querySelectorAll("[data-cmp-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        state.cmpMode = b.dataset.cmpMode;
        track(`compare_mode_selected:${state.cmpMode}`);
        renderAll();
      })
    );
    document.querySelectorAll("[data-preset-year]").forEach((b) =>
      b.addEventListener("click", () => {
        state.birthYear = Number(b.dataset.presetYear);
        state.scrubAge = REF_YEAR - state.birthYear;
        renderAll();
      })
    );

    const setYear = (yr) => {
      const minY = countryMinYear(state.country);
      state.birthYear = Math.max(minY, Math.min(2025, yr));
      state.scrubAge = REF_YEAR - state.birthYear;
      renderAll();
    };
    document.getElementById("birth-year-range").addEventListener("input", (e) => setYear(Number(e.target.value)));
    document.getElementById("year-dec").addEventListener("click", () => setYear(state.birthYear - 1));
    document.getElementById("year-inc").addEventListener("click", () => setYear(state.birthYear + 1));

    document.getElementById("age-scrubber").addEventListener("input", (e) => {
      state.scrubAge = Number(e.target.value);
      if (!state.scrubTracked) {
        state.scrubTracked = true;
        track("timeline_scrubbed");
      }
      renderAll();
    });

    document.getElementById("subject-label-input").addEventListener("input", (e) => {
      state.subjectLabel = e.target.value.trim() || "Tú";
      renderAll();
    });

    document.getElementById("cmp-country-select").addEventListener("change", (e) => {
      state.cmpCountry = e.target.value;
      renderAll();
    });

    const TAB_ORDER = ["compare", "family", "history", "notables", "widget"];
    for (const tab of TAB_ORDER) {
      const tabBtn = document.getElementById("tab-" + tab);
      tabBtn.addEventListener("click", () => {
        state.activeTab = tab;
        track(`tab_opened:${tab}`);
        renderAll();
      });
      tabBtn.addEventListener("keydown", (e) => {
        const idx = TAB_ORDER.indexOf(tab);
        let next = idx;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % TAB_ORDER.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = TAB_ORDER.length - 1;
        else return;
        e.preventDefault();
        state.activeTab = TAB_ORDER[next];
        track(`tab_opened:${state.activeTab}`);
        renderAll();
        document.getElementById("tab-" + state.activeTab).focus();
      });
    }

    // Widget Creator bindings
    const syncWidgetCreator = () => {
      state.widgetCreator.kind = document.getElementById("wc-kind").value;
      state.widgetCreator.country = document.getElementById("wc-country").value;
      const yr = Number(document.getElementById("wc-year").value);
      if (!isNaN(yr)) state.widgetCreator.year = Math.max(countryMinYear(state.widgetCreator.country), Math.min(2025, yr));
      state.widgetCreator.to = document.getElementById("wc-to").value;
      state.widgetCreator.msg = document.getElementById("wc-msg").value;
      renderWidgetCreator();
    };
    for (const id of ["wc-kind", "wc-country", "wc-year", "wc-to", "wc-msg"]) {
      document.getElementById(id).addEventListener("input", syncWidgetCreator);
      document.getElementById(id).addEventListener("change", syncWidgetCreator);
    }

    document.getElementById("wc-preview-btn").addEventListener("click", () => {
      syncWidgetCreator();
      const cfg = state.widgetCreator;
      state.activeWidget = {
        kind: cfg.kind,
        country: cfg.country,
        year: cfg.year,
        to: sanitizePlainText(cfg.to, 24),
        msg: sanitizePlainText(cfg.msg, 80),
        embed: false,
        guess: 500,
        revealed: false,
      };
      track(`widget_created:${cfg.kind}`);
      renderWidgetPlayer();
      document.getElementById("widget-player-stage").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("wc-copy-link-btn").addEventListener("click", () => {
      syncWidgetCreator();
      const url = document.getElementById("wc-generated-url").value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      track(`widget_created:${state.widgetCreator.kind}`);
      document.getElementById("wc-status").textContent = I18N[state.lang].wcCopiedLink;
    });

    document.getElementById("wc-copy-iframe-btn").addEventListener("click", () => {
      syncWidgetCreator();
      const embedUrl = window.location.origin + window.location.pathname + encodeWidgetHash(state.widgetCreator, true);
      const code = `<iframe src="${embedUrl}" title="Survivors Widget" width="100%" height="560" style="border:0;border-radius:12px;" sandbox="allow-scripts"></iframe>`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      track(`widget_created:${state.widgetCreator.kind}`);
      document.getElementById("wc-status").textContent = I18N[state.lang].wcCopiedIframe;
    });

    // Widget Player bindings
    document.getElementById("wp-guess-slider").addEventListener("input", (e) => {
      if (!state.activeWidget) return;
      state.activeWidget.guess = Number(e.target.value);
      document.getElementById("wp-guess-out").textContent = fmt(state.activeWidget.guess, state.lang);
    });

    document.getElementById("wp-reveal-btn").addEventListener("click", () => {
      const w = state.activeWidget;
      if (!w) return;
      w.revealed = true;
      const targetYear = w.kind === "progress" ? Math.max(MIN_COMPUTED + 30, w.year) : w.year;
      const coh = getCohort(w.country, targetYear);
      if (coh) {
        const idx = w.kind === "progress" ? Math.min(5, coh.l.length - 1) : coh.l.length - 1;
        const cal = w.guess < coh.l[idx] ? "under" : w.guess > coh.h[idx] ? "over" : "within";
        track(`widget_guess_submitted:${cal}`);
      }
      renderWidgetPlayer();
    });

    document.getElementById("wp-explore-btn").addEventListener("click", () => {
      if (!state.activeWidget) return;
      state.country = state.activeWidget.country;
      state.birthYear = state.activeWidget.year;
      state.scrubAge = REF_YEAR - state.birthYear;
      state.regionIdx = 0;
      state.activeWidget = null;
      document.body.classList.remove("embed-mode");
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      renderAll();
      document.getElementById("cohort-stage").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("wp-create-own-btn").addEventListener("click", () => {
      state.activeWidget = null;
      state.activeTab = "widget";
      document.body.classList.remove("embed-mode");
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      renderAll();
      document.getElementById("panel-widget").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("wp-exit-btn").addEventListener("click", () => {
      state.activeWidget = null;
      document.body.classList.remove("embed-mode");
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      renderAll();
    });

    const supportDialog = document.getElementById("support-dialog");
    document.querySelectorAll("[data-open-support]").forEach((btn) => {
      btn.addEventListener("click", () => {
        track("support_opened");
        supportDialog.showModal();
      });
    });
    document.getElementById("close-support-btn").addEventListener("click", () => supportDialog.close());
    document.getElementById("wc-share-native").addEventListener("click", () => {
      syncWidgetCreator();
      const url = document.getElementById("wc-generated-url").value;
      const text = document.getElementById("wc-preview-question").textContent;
      if (navigator.share) {
        navigator.share({ title: document.getElementById("brand-title").textContent, text, url }).catch(() => {});
      }
    });

    // Visible birthplace search (accent-folded) with ARIA combobox keyboard support
    const searchInput = document.getElementById("place-search");
    const resultsUl = document.getElementById("search-results");
    let searchHits = [];
    let activeSearchIdx = -1;

    const closeSearch = () => {
      resultsUl.hidden = true;
      resultsUl.innerHTML = "";
      searchHits = [];
      activeSearchIdx = -1;
      searchInput.setAttribute("aria-expanded", "false");
      searchInput.removeAttribute("aria-activedescendant");
    };

    const buildSearchIndex = () => {
      const tr = I18N[state.lang];
      const items = [];
      for (const iso2 of Object.keys(DATA.countries)) {
        const c = DATA.countries[iso2];
        items.push({
          label: countryName(iso2),
          search: fold(`${c.name_es} ${c.name_pt} ${c.name_en} ${iso2}`),
          supported: true,
          iso2,
          tag: tr.searchTagCountry,
        });
      }
      for (const s of MAP_SHAPES.filter((m) => !m.supported)) {
        items.push({
          label: s.name,
          search: fold(`${s.name} ${s.iso2}`),
          supported: false,
          iso2: s.iso2,
          name: s.name,
          tag: tr.searchTagRequest,
        });
      }
      return items;
    };

    const selectSearchHit = (hit) => {
      if (!hit) return;
      searchInput.value = hit.label;
      closeSearch();
      if (hit.supported) {
        state.unsupported = null;
        state.country = hit.iso2;
        state.regionIdx = 0;
        const minY = countryMinYear(hit.iso2);
        if (state.birthYear < minY) state.birthYear = minY;
        state.scrubAge = REF_YEAR - state.birthYear;
      } else {
        state.unsupported = { iso2: hit.iso2, name: hit.name };
      }
      renderAll();
    };

    const setActiveHit = (idx) => {
      activeSearchIdx = idx;
      const opts = resultsUl.querySelectorAll('[role="option"]');
      opts.forEach((el, i) => {
        const on = i === idx;
        el.setAttribute("aria-selected", String(on));
        if (on) {
          searchInput.setAttribute("aria-activedescendant", el.id);
          el.scrollIntoView({ block: "nearest" });
        }
      });
      if (idx < 0) searchInput.removeAttribute("aria-activedescendant");
    };

    searchInput.addEventListener("input", () => {
      const q = fold(searchInput.value);
      if (!q) { closeSearch(); return; }
      const tr = I18N[state.lang];
      searchHits = buildSearchIndex().filter((it) => it.search.includes(q)).slice(0, 7);
      resultsUl.innerHTML = "";
      activeSearchIdx = -1;
      searchInput.setAttribute("aria-expanded", "true");
      searchInput.removeAttribute("aria-activedescendant");
      if (searchHits.length === 0) {
        const li = document.createElement("li");
        li.className = "search-empty";
        li.setAttribute("role", "presentation");
        li.textContent = tr.searchNoResults;
        resultsUl.appendChild(li);
        resultsUl.hidden = false;
        return;
      }
      searchHits.forEach((hit, i) => {
        const li = document.createElement("li");
        li.setAttribute("role", "presentation");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = `search-opt-${i}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", "false");
        btn.tabIndex = -1;
        const span1 = document.createElement("span");
        span1.textContent = hit.label;
        const span2 = document.createElement("span");
        span2.className = "search-tag";
        span2.textContent = hit.tag;
        btn.appendChild(span1);
        btn.appendChild(span2);
        btn.addEventListener("click", () => selectSearchHit(hit));
        li.appendChild(btn);
        resultsUl.appendChild(li);
      });
      resultsUl.hidden = false;
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!resultsUl.hidden) {
          e.preventDefault();
          closeSearch();
        }
        return;
      }
      if (resultsUl.hidden || searchHits.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveHit((activeSearchIdx + 1) % searchHits.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prevIdx = activeSearchIdx < 0 ? searchHits.length - 1 : (activeSearchIdx - 1 + searchHits.length) % searchHits.length;
        setActiveHit(prevIdx);
      } else if (e.key === "Enter") {
        e.preventDefault();
        selectSearchHit(activeSearchIdx >= 0 ? searchHits[activeSearchIdx] : searchHits[0]);
      }
    });

    document.getElementById("close-request-btn").addEventListener("click", () => {
      state.unsupported = null;
      searchInput.value = "";
      closeSearch();
      renderAll();
    });

    // Family form & hash sharing (optional year of death)
    const famDeathInput = document.getElementById("fam-death-year");
    famDeathInput.addEventListener("input", () => famDeathInput.setCustomValidity(""));
    document.getElementById("fam-country").addEventListener("change", () => syncFamilyYearBounds(true));
    document.getElementById("fam-year").addEventListener("input", () => syncFamilyYearBounds(false));
    document.getElementById("family-add-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.family.length >= 6) return;
      const lbl = document.getElementById("fam-label").value.trim();
      const yrRaw = Number(document.getElementById("fam-year").value);
      const iso = document.getElementById("fam-country").value;
      if (!lbl || isNaN(yrRaw)) return;
      const birthYear = Math.max(familyMinYear(iso), Math.min(2025, yrRaw));
      const deathRaw = famDeathInput.value.trim();
      let deathYear = null;
      if (deathRaw !== "") {
        const dy = Number(deathRaw);
        if (!Number.isInteger(dy) || dy < birthYear || dy > REF_YEAR) {
          famDeathInput.setCustomValidity(I18N[state.lang].famDeathInvalid);
          famDeathInput.reportValidity();
          return;
        }
      }
      famDeathInput.setCustomValidity("");
      if (deathRaw !== "") deathYear = Number(deathRaw);
      const member = { label: lbl.slice(0, 18), year: birthYear, country: iso };
      if (deathYear !== null) member.deathYear = deathYear;
      state.family.push(member);
      track(deathYear !== null ? "family_member_added_with_death_year" : "family_member_added");
      document.getElementById("fam-label").value = "";
      famDeathInput.value = "";
      renderFamily();
    });

    document.getElementById("copy-family-link").addEventListener("click", () => {
      const hash = encodeFamilyHash();
      const url = window.location.origin + window.location.pathname + window.location.search + hash;
      window.history.replaceState(null, "", hash);
      copyText(url);
      track("family_link_copied");
      document.getElementById("copy-status").textContent = I18N[state.lang].famLinkSaved(hash);
    });

    document.getElementById("receiver-reset-btn").addEventListener("click", () => {
      document.getElementById("receiver-banner").hidden = true;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    });

    // Timeline playback (slower; Colombia expands the timeline and reveals historical highlights)
    const PLAYBACK_INTERVAL_MS = 340;
    const togglePlay = () => {
      if (state.playing) {
        clearInterval(state.playTimer);
        state.playing = false;
        renderAll();
        return;
      }
      const maxAge = REF_YEAR - state.birthYear;
      if (state.scrubAge >= maxAge) state.scrubAge = 0;
      state.playing = true;
      if (state.country === "CO") state.timelineExpanded = true;
      renderAll();
      state.playTimer = setInterval(() => {
        if (state.scrubAge >= maxAge) {
          clearInterval(state.playTimer);
          state.playing = false;
        } else {
          state.scrubAge += 1;
        }
        renderAll();
      }, PLAYBACK_INTERVAL_MS);
    };
    document.getElementById("play-timeline-btn").addEventListener("click", togglePlay);

    // Sources & Provenance Dialog
    const dialog = document.getElementById("sources-dialog");
    const openDialog = (e) => {
      if (e) e.preventDefault();
      track("sources_opened");
      document.getElementById("dialog-body").innerHTML = I18N[state.lang].dialogBody(DATA.vintage);
      dialog.showModal();
    };
    document.getElementById("open-provenance-btn").addEventListener("click", openDialog);
    document.getElementById("open-sources-link").addEventListener("click", openDialog);
    document.getElementById("close-dialog-btn").addEventListener("click", () => dialog.close());

    // Share-result controls (URL state is query-encoded; no third-party calls).
    const shareBtn = document.getElementById("share-result-btn");
    const shareBar = document.getElementById("share-result-bar");
    shareBtn.addEventListener("click", () => {
      const willOpen = shareBar.hidden;
      shareBar.hidden = !willOpen;
      shareBtn.setAttribute("aria-expanded", String(willOpen));
      document.getElementById("res-share-toast").textContent = "";
      if (willOpen) track("share_result_opened");
      syncShareLinks();
    });
    document.getElementById("res-share-wa").addEventListener("click", () => track("share_channel_clicked:whatsapp"));
    document.getElementById("res-share-tg").addEventListener("click", () => track("share_channel_clicked:telegram"));
    document.getElementById("res-share-copy").addEventListener("click", () => {
      track("share_channel_clicked:copy");
      const url = buildShareUrl();
      copyText(url).then((ok) => {
        document.getElementById("res-share-toast").textContent = ok ? I18N[state.lang].shareCopied : url;
      });
    });

    // ?variants=1 A/B test controls
    document.getElementById("variant-voice").addEventListener("change", (e) => {
      state.voice = e.target.value;
      renderAll();
    });
    document.getElementById("variant-iqr").addEventListener("change", (e) => {
      state.showIqr = e.target.checked;
      renderAll();
    });

    // Multi-surface Structured Feedback Dialog (Zero Backend, LLM-Reviewable JSON)
    const fbDialog = document.getElementById("feedback-dialog");
    let activeFbSurface = "general";
    const sessionFeedbackLog = [];

    const buildFeedbackPayload = () => {
      const mon = window.SURVIVORS_MONITOR ? window.SURVIVORS_MONITOR.summary() : { totalEvents: 0, counts: {} };
      return {
        schema: "survivors_feedback_v1",
        timestamp_utc: new Date().toISOString().slice(0, 19) + "Z",
        surface: activeFbSurface,
        role: document.getElementById("fb-role").value,
        signal: document.getElementById("fb-signal").value,
        dots_pref: document.getElementById("fb-dots-pref").value,
        comment: document.getElementById("fb-comment").value.trim().slice(0, 1000),
        context: {
          lang: state.lang,
          theme: state.theme,
          dot_scale: state.dotScale,
          country: state.country,
          voice_variant: state.voice,
          iqr_enabled: state.showIqr,
          viewport_bucket: window.innerWidth < 600 ? "mobile" : window.innerWidth < 1024 ? "tablet" : "desktop",
          brand_tested: document.getElementById("brand-title").textContent,
        },
        session_events: mon.counts,
      };
    };

    const refreshFbPreview = () => {
      document.getElementById("fb-json-preview").textContent = JSON.stringify(buildFeedbackPayload(), null, 2);
    };

    document.querySelectorAll("[data-feedback-surface]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tr = I18N[state.lang];
        activeFbSurface = btn.dataset.feedbackSurface || "general";
        document.getElementById("fb-surface-badge").textContent =
          `${tr.fbSurfacePrefix} ${tr.fbSurfaces[activeFbSurface] || activeFbSurface}`;
        document.getElementById("fb-status").textContent = "";
        refreshFbPreview();
        fbDialog.showModal();
      });
    });

    for (const id of ["fb-role", "fb-signal", "fb-dots-pref", "fb-comment"]) {
      document.getElementById(id).addEventListener("input", refreshFbPreview);
      document.getElementById(id).addEventListener("change", refreshFbPreview);
    }

    document.getElementById("close-fb-btn").addEventListener("click", () => fbDialog.close());

    const downloadJsonl = (records) => {
      const content = records.map((r) => JSON.stringify(r)).join("\n") + "\n";
      const blob = new Blob([content], { type: "application/x-ndjson;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `survivors-feedback-${new Date().toISOString().slice(0, 10)}.jsonl`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    };

    document.getElementById("fb-github-btn").addEventListener("click", () => {
      const tr = I18N[state.lang];
      const payload = buildFeedbackPayload();
      if (!payload.comment) {
        document.getElementById("fb-status").textContent = tr.fbNeedComment;
        return;
      }
      sessionFeedbackLog.push(payload);
      document.getElementById("download-session-fb-btn").hidden = false;
      const title = `[Feedback][${payload.surface}] ${payload.signal} (${payload.role})`;
      const body = [
        `### Comentario (${payload.context.lang})`,
        payload.comment,
        "",
        "### Structured Feedback JSON (for `scripts/review_feedback.py`)",
        "```json",
        JSON.stringify(payload, null, 2),
        "```",
      ].join("\n");
      const url =
        "https://github.com/Ruta-Astuta/survivors/issues/new?" +
        new URLSearchParams({
          labels: "usability,phase-0,feedback",
          title,
          body,
        }).toString();
      window.open(url, "_blank", "noopener,noreferrer");
      document.getElementById("fb-status").textContent = tr.fbGithubOpened;
    });

    document.getElementById("fb-copy-btn").addEventListener("click", () => {
      const tr = I18N[state.lang];
      const payload = buildFeedbackPayload();
      if (!payload.comment) {
        document.getElementById("fb-status").textContent = tr.fbNeedCommentCopy;
        return;
      }
      sessionFeedbackLog.push(payload);
      document.getElementById("download-session-fb-btn").hidden = false;
      copyText(JSON.stringify(payload, null, 2));
      document.getElementById("fb-status").textContent = tr.fbJsonCopied;
    });

    document.getElementById("fb-save-local-btn").addEventListener("click", () => {
      const tr = I18N[state.lang];
      const payload = buildFeedbackPayload();
      if (!payload.comment) {
        document.getElementById("fb-status").textContent = tr.fbNeedCommentSave;
        return;
      }
      sessionFeedbackLog.push(payload);
      document.getElementById("download-session-fb-btn").hidden = false;
      downloadJsonl(sessionFeedbackLog);
      document.getElementById("fb-comment").value = "";
      refreshFbPreview();
      document.getElementById("fb-status").textContent = tr.fbSaved(sessionFeedbackLog.length);
    });

    document.getElementById("download-session-fb-btn").addEventListener("click", () => {
      if (sessionFeedbackLog.length > 0) downloadJsonl(sessionFeedbackLog);
    });

    // Timeline hover/pointer tooltip: analytics-style card with computed figures only.
    const timelineSvg = document.getElementById("timeline-svg");
    const timelineTip = document.getElementById("timeline-tooltip");
    const hideTimelineTip = () => {
      if (timelineTip) timelineTip.hidden = true;
    };
    const showTimelineTip = (evt) => {
      if (!timelineTip || !timelineHoverPoints || !timelineHoverMeta || !isComputedView()) return;
      const rect = timelineSvg.getBoundingClientRect();
      if (rect.width <= 0) return;
      const xVb = ((evt.clientX - rect.left) / rect.width) * timelineHoverMeta.W;
      const ratio = (xVb - timelineHoverMeta.padL) / timelineHoverMeta.plotW;
      const age = Math.max(0, Math.min(timelineHoverMeta.maxAge, Math.round(ratio * timelineHoverMeta.maxAge)));
      const pt = timelineHoverPoints[age];
      if (!pt) return;
      const tr = I18N[state.lang];
      timelineTip.textContent = "";
      const row = document.createElement("div");
      row.className = "tt-row";
      const dot = document.createElement("span");
      dot.className = "tt-dot";
      row.appendChild(dot);
      const txt = document.createElement("span");
      txt.textContent = tr.timelineReadout(
        pt.year,
        pt.age,
        scaleVal(pt.lo, state.dotScale),
        scaleVal(pt.hi, state.dotScale),
        state.dotScale
      );
      row.appendChild(txt);
      timelineTip.appendChild(row);
      if (pt.proj) {
        const tag = document.createElement("span");
        tag.className = "tt-tag";
        tag.textContent = tr.projectionTag;
        timelineTip.appendChild(tag);
      }
      const leftPct = Math.max(14, Math.min(86, (pt.x / timelineHoverMeta.W) * 100));
      const topPct = Math.max(6, (pt.y / timelineHoverMeta.H) * 100);
      timelineTip.style.left = `${leftPct}%`;
      timelineTip.style.top = `${topPct}%`;
      timelineTip.hidden = false;
    };
    timelineSvg.addEventListener("pointermove", showTimelineTip);
    timelineSvg.addEventListener("pointerdown", showTimelineTip);
    timelineSvg.addEventListener("pointerleave", hideTimelineTip);
    timelineSvg.addEventListener("pointercancel", hideTimelineTip);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resetCrowdAnimation();
        renderAll();
      }, 150);
    });
  }

  initFromUrl();
  bindEvents();
  renderAll();
})();
