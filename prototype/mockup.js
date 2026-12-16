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
    theme: "light",
    birthYear: 1950,
    country: DETECTED.country,
    regionIdx: 0,
    scrubAge: REF_YEAR - 1950,
    dotScale: 1000,
    subjectLabel: I18N[DETECTED.lang].defaultSubject,
    cmpMode: "place",
    cmpCountry: DETECTED.country === "JP" ? "SE" : "JP",
    activeTab: "compare",
    family: [
      { label: DETECTED.lang === "en" ? "Grandma" : DETECTED.lang === "pt" ? "Avó" : "Abuela", year: 1950, country: DETECTED.country },
      { label: DETECTED.lang === "en" ? "Mom" : DETECTED.lang === "pt" ? "Mãe" : "Mamá", year: 1974, country: DETECTED.country },
      { label: DETECTED.lang === "en" ? "Me" : DETECTED.lang === "pt" ? "Eu" : "Yo", year: 1998, country: DETECTED.country },
    ],
    playing: false,
    playTimer: null,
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

  function isComputedView() {
    return state.regionIdx === 0 && state.birthYear >= countryMinYear(state.country) && state.birthYear <= REF_YEAR;
  }

  function scaleVal(per1000, scale) {
    return scale === 100 ? Math.round(per1000 / 10) : per1000;
  }

  // Parse ?variants=1 and #f=v1 family fragment on boot
  function initFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("variants") === "1") {
      document.getElementById("variants-bar").hidden = false;
    }
    if (window.location.hash.startsWith("#f=v1&")) {
      const raw = new URLSearchParams(window.location.hash.slice(6));
      const items = (raw.get("m") || "").split(";").filter(Boolean).slice(0, 6);
      const parsed = [];
      for (const item of items) {
        const [label, yrStr, iso2] = item.split(",");
        const yr = parseInt(yrStr, 10);
        if (label && !isNaN(yr) && yr >= 1950 && yr <= 2025 && DATA.countries[iso2]) {
          parsed.push({ label: decodeURIComponent(label).slice(0, 18), year: yr, country: iso2 });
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
          `Vista familiar compartida (${parsed.map((p) => `${p.label} ${p.year}`).join(" · ")}). ¿Quieres explorar también tu generación?`;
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
    // Always default to Paper Light on Phase 0 unless user explicitly prefers dark or clicks toggle
    document.documentElement.setAttribute("data-theme", state.theme);
  }

  function encodeFamilyHash() {
    const encoded = state.family
      .slice(0, 6)
      .map((m) => `${encodeURIComponent(m.label)},${m.year},${m.country}`)
      .join(";");
    return `#f=v1&m=${encoded}`;
  }

  // Render Atlas SVG with live choropleth re-coloring
  function renderAtlas() {
    const svg = document.getElementById("world-atlas");
    svg.innerHTML = "";
    const ns = "http://www.w3.org/2000/svg";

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
          // Map survival ratio [0.45..1.0] to perceptually smooth teal lightness
          const norm = Math.max(0, Math.min(1, (ratio - 0.45) / 0.55));
          const lightness = (0.83 - norm * 0.41).toFixed(3);
          const chroma = (0.025 + norm * 0.08).toFixed(3);
          path.style.fill = `oklch(${lightness} ${chroma} 198)`;
        } else {
          path.style.fill = "var(--model-stripe)";
        }
        if (s.iso2 === state.country && !state.unsupported) {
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
    const colAlive = isPrimary ? styles.getPropertyValue("--alive").trim() : styles.getPropertyValue("--compare").trim();
    const colUnc = styles.getPropertyValue("--uncertain").trim();
    const colDep = styles.getPropertyValue("--departed").trim();
    const colSub = styles.getPropertyValue("--subject").trim();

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

  // Render Timeline SVG + Dotted Last-Data Line + Colored "Today*" Line + Star Footnote
  function renderTimeline(coh) {
    const tr = I18N[state.lang];
    const svg = document.getElementById("timeline-svg");
    const ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";
    const W = 560, H = 264;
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

      // Observed solid segment (max(birthYear, 1950)..=2023)
      if (estEndAge > obsStartAge) {
        let obsD = `M ${xOf(obsStartAge)} ${yOf(coh.m[obsStartAge])}`;
        for (let a = obsStartAge + 1; a <= estEndAge; a++) obsD += ` L ${xOf(a)} ${yOf(coh.m[a])}`;
        const obsPath = document.createElementNS(ns, "path");
        obsPath.setAttribute("d", obsD);
        obsPath.setAttribute("fill", "none");
        obsPath.setAttribute("stroke", "var(--alive)");
        obsPath.setAttribute("stroke-width", "2.6");
        svg.appendChild(obsPath);
      }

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
      const msg = document.createElementNS(ns, "text");
      msg.setAttribute("x", String(W / 2));
      msg.setAttribute("y", String(H / 2));
      msg.setAttribute("text-anchor", "middle");
      msg.setAttribute("fill", "var(--ink-muted)");
      msg.setAttribute("font-size", "13");
      msg.textContent = "Curva pre-1950 / regional pendiente de compilación validada";
      svg.appendChild(msg);
      document.getElementById("timeline-readout").textContent = `${state.birthYear + state.scrubAge}: entre A y B`;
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
        : `Pendiente de validación regional/histórica`;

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

  function renderCompare(coh) {
    const tr = I18N[state.lang];
    const cmpWrap = document.getElementById("cmp-country-wrap");
    cmpWrap.hidden = state.cmpMode !== "place";

    const leftCanvas = document.getElementById("cmp-canvas-left");
    const rightCanvas = document.getElementById("cmp-canvas-right");
    const verdict = document.getElementById("compare-verdict");

    if (!coh || !isComputedView()) {
      verdict.textContent = "Selecciona un país completo entre 1950 y 2025 para ver comparaciones con cifras reales calculadas.";
      drawCrowd(leftCanvas, null, null, 100, true, "", 0.56);
      drawCrowd(rightCanvas, null, null, 100, false, "", 0.56);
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
        : "entre A y B";

    drawCrowd(leftCanvas, lLo, lHi, Math.min(state.dotScale, 100), true, "", 0.56);
    drawCrowd(rightCanvas, rLo, rHi, Math.min(state.dotScale, 100), false, "", 0.56);
  }

  function renderFamily() {
    const chips = document.getElementById("family-chips");
    chips.innerHTML = "";
    const palette = ["var(--alive)", "var(--subject)", "var(--compare)", "oklch(0.52 0.11 155)", "oklch(0.50 0.11 320)", "oklch(0.45 0.08 40)"];

    state.family.forEach((m, idx) => {
      const chip = document.createElement("span");
      chip.className = "fam-chip";
      const dot = document.createElement("i");
      dot.className = "dot-key";
      dot.style.background = palette[idx % palette.length];
      chip.appendChild(dot);
      const txt = document.createElement("span");
      txt.textContent = `${m.label} · ${m.year} · ${countryName(m.country)}`;
      chip.appendChild(txt);
      if (state.family.length > 1) {
        const rm = document.createElement("button");
        rm.type = "button";
        rm.setAttribute("aria-label", `Quitar ${m.label}`);
        rm.textContent = "×";
        rm.addEventListener("click", () => {
          state.family.splice(idx, 1);
          renderFamily();
        });
        chip.appendChild(rm);
      }
      chips.appendChild(chip);
    });

    // Shared calendar-year SVG (1950..=2026)
    const svg = document.getElementById("family-svg");
    const ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";
    const W = 560, H = 230, padL = 44, padR = 64, padT = 18, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const xOf = (yr) => padL + ((yr - MIN_COMPUTED) / (REF_YEAR - MIN_COMPUTED)) * plotW;
    const yOf = (val) => padT + (1 - val / 1000) * plotH;

    for (const yr of [1950, 1970, 1990, 2010, 2026]) {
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
      const coh = getCohort(m.country, m.year);
      if (!coh) return;
      let d = `M ${xOf(m.year)} ${yOf(coh.m[0])}`;
      for (let a = 1; a < coh.m.length; a++) {
        d += ` L ${xOf(m.year + a)} ${yOf(coh.m[a])}`;
      }
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", palette[idx % palette.length]);
      p.setAttribute("stroke-width", "2.4");
      svg.appendChild(p);

      const endY = yOf(coh.m[coh.m.length - 1]);
      const lbl = document.createElementNS(ns, "text");
      lbl.setAttribute("x", String(W - padR + 6));
      lbl.setAttribute("y", String(endY + 4));
      lbl.setAttribute("font-size", "11");
      lbl.setAttribute("font-weight", "600");
      lbl.setAttribute("fill", palette[idx % palette.length]);
      lbl.textContent = m.label;
      svg.appendChild(lbl);
    });

    // Update static WhatsApp preview card mock
    const lead = state.family[0] || { label: state.subjectLabel, year: state.birthYear, country: state.country };
    const leadCoh = getCohort(lead.country, lead.year);
    const brand = document.getElementById("brand-title").textContent;
    document.getElementById("wa-card-kicker").textContent = `${brand} · ${countryName(lead.country)} (${lead.year})`;
    document.getElementById("wa-card-big").textContent = leadCoh
      ? `Entre ${fmt(leadCoh.l[leadCoh.l.length - 1], state.lang)} y ${fmt(leadCoh.h[leadCoh.h.length - 1], state.lang)} de cada ${fmt(1000, state.lang)}`
      : "Entre A y B de cada 1.000";
    document.getElementById("wa-card-sub").textContent =
      `Vista familiar: ${state.family.map((f) => `${f.label} (${f.year})`).join(" · ")}`;
    document.getElementById("wa-meta-title").textContent = `${brand} — ${countryName(lead.country)} ${lead.year}`;
    document.getElementById("wa-meta-desc").textContent = "Toca para ver la línea de tiempo y comparar con tu generación.";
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
        p.textContent = "Sin registros en esta muestra reducida de prototipo para esta edad y país.";
        container.appendChild(p);
        return;
      }
      for (const person of items) {
        const card = document.createElement("article");
        card.className = "notable-card";
        const badgeScope = person.country === state.country ? person.region : `${countryName(person.country)} (cohorte internacional de muestra)`;
        const lifeLine = isDeceased
          ? `n. ${person.birth} – f. ${person.death} (${person.age} años)`
          : `n. ${person.birth} · ${REF_YEAR - person.birth} años`;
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
          alert(tr.reportedMsg);
        });
        container.appendChild(card);
      }
    };

    renderList("living-list", living, false);
    renderList("deceased-list", deceased, true);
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
    document.getElementById("proto-banner-text").textContent = tr.banner;
    document.getElementById("open-sources-link").textContent = tr.sourcesLink;
    document.getElementById("edition-badge").textContent = tr.edition;
    document.getElementById("main-question").textContent = tr.heroQ;
    document.getElementById("hero-sub").textContent = tr.heroSub;
    document.getElementById("lbl-birth-year").textContent = tr.birthYear;
    document.getElementById("lbl-place-search").textContent = tr.placeSearch;
    document.getElementById("place-search").placeholder = tr.placePh;
    document.getElementById("map-caption").textContent = tr.mapCaption;
    document.getElementById("lbl-legend-low").textContent = tr.low;
    document.getElementById("lbl-legend-high").textContent = tr.high;
    document.getElementById("btn-theme-light").textContent = tr.themeLight;
    document.getElementById("btn-theme-dark").textContent = tr.themeDark;
    document.getElementById("btn-theme-proj").textContent = tr.themeProj;
    document.getElementById("btn-scale-1000").textContent = tr.scale1000;
    document.getElementById("btn-scale-100").textContent = tr.scale100;
    document.getElementById("lbl-subject-dot").textContent = tr.subjectDot;
    document.getElementById("open-provenance-btn").textContent = tr.provenanceBtn;
    document.getElementById("leg-subject").textContent = state.subjectLabel || "Tú";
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

    // Sync birth year controls
    document.getElementById("birth-year-range").value = String(state.birthYear);
    document.getElementById("birth-year-out").textContent = String(state.birthYear);
    document.getElementById("age-chip").textContent = tr.ageChip(REF_YEAR - state.birthYear);

    // Sync Admin-1 preview chips when CO or US selected
    const regionBar = document.getElementById("region-bar");
    const regionChips = document.getElementById("region-chips");
    if (ADMIN1_PREVIEW[state.country] && !state.unsupported) {
      regionBar.hidden = false;
      regionChips.innerHTML = "";
      ADMIN1_PREVIEW[state.country].forEach((lbl, idx) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip-btn" + (idx === state.regionIdx ? " active" : "");
        b.textContent = lbl;
        b.addEventListener("click", () => {
          state.regionIdx = idx;
          renderAll();
        });
        regionChips.appendChild(b);
      });
    } else {
      regionBar.hidden = true;
    }

    // Unsupported country sheet
    const reqSheet = document.getElementById("request-sheet");
    if (state.unsupported) {
      reqSheet.hidden = false;
      document.getElementById("request-title").textContent = `${state.unsupported.name}`;
      document.getElementById("request-desc").textContent = tr.unsupportedDesc(state.unsupported.name);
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

      drawCrowd(document.getElementById("crowd-canvas"), coh.l[state.scrubAge], coh.h[state.scrubAge], state.dotScale, true, state.subjectLabel);

      const depCount = Math.max(0, state.dotScale - hi);
      const uncCount = Math.max(0, hi - lo);
      tbody.innerHTML = `
        <tr><td>${tr.legAlive} (${state.subjectLabel})</td><td>${fmt(lo, state.lang)}</td></tr>
        <tr><td>${tr.legUncertain}</td><td>${fmt(uncCount, state.lang)}</td></tr>
        <tr><td>${tr.legDeparted}</td><td>${fmt(depCount, state.lang)}</td></tr>
      `;
    } else {
      headlineEl.textContent = tr.headlinePlaceholder(state.dotScale, place, state.birthYear);
      sublineEl.textContent = "Este prototipo solo muestra números reales calculados para los 10 países completos (1950–2025).";
      drawCrowd(document.getElementById("crowd-canvas"), null, null, state.dotScale, true, state.subjectLabel);
      tbody.innerHTML = `<tr><td>${tr.legAlive}</td><td>entre A y B</td></tr>`;
    }

    renderAtlas();
    renderTimeline(coh);
    renderCompare(coh);
    renderFamily();
    renderNotables();
    renderWidgetCreator();
    renderWidgetPlayer();
    syncButtons();
  }

  function widgetQuestionText(cfg) {
    const place = countryName(cfg.country);
    if (cfg.kind === "progress") {
      const yrNow = Math.max(MIN_COMPUTED + 30, cfg.year);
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

    document.getElementById("wc-kind").value = cfg.kind;
    document.getElementById("wc-year").value = String(cfg.year);
    document.getElementById("wc-generated-url").value = shareUrl;

    const greetEl = document.getElementById("wc-preview-greeting");
    const cleanTo = sanitizePlainText(cfg.to, 24);
    const cleanMsg = sanitizePlainText(cfg.msg, 80);
    if (cleanTo || cleanMsg) {
      greetEl.hidden = false;
      greetEl.textContent = cleanTo && cleanMsg ? `${cleanTo}: «${cleanMsg}»` : cleanTo ? `Para ${cleanTo}` : `«${cleanMsg}»`;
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

    const greetEl = document.getElementById("wp-greeting");
    if (w.to || w.msg) {
      greetEl.hidden = false;
      greetEl.textContent = w.to && w.msg ? `Hola ${w.to} — «${w.msg}»` : w.to ? `Hola ${w.to}` : `«${w.msg}»`;
    } else {
      greetEl.hidden = true;
    }

    document.getElementById("wp-question").textContent = widgetQuestionText(w);
    document.getElementById("wp-sub").textContent =
      w.kind === "progress"
        ? "Mueve el control con tu intuición antes de descubrir cómo cambió la supervivencia infantil en 30 años."
        : "Mueve el control con tu intuición y luego compárala con los datos reales de la ONU (WPP 2024).";

    const slider = document.getElementById("wp-guess-slider");
    slider.value = String(w.guess);
    document.getElementById("wp-guess-out").textContent = fmt(w.guess, state.lang);

    const guessBox = document.getElementById("wp-guess-box");
    const revealBox = document.getElementById("wp-reveal-box");
    guessBox.hidden = w.revealed;
    revealBox.hidden = !w.revealed;

    if (!w.revealed) return;

    const targetYear = w.kind === "progress" ? Math.max(MIN_COMPUTED + 30, w.year) : w.year;
    const coh = getCohort(w.country, targetYear);
    if (!coh) return;

    const idx = w.kind === "progress" ? Math.min(5, coh.l.length - 1) : coh.l.length - 1;
    const lo = coh.l[idx];
    const hi = coh.h[idx];
    const mid = coh.m[idx];

    let verdict = "";
    if (w.guess < lo) {
      verdict = `Estimaste más bajo que la realidad: en realidad son entre ${fmt(lo, state.lang)} y ${fmt(hi, state.lang)} de cada 1.000 (estimaste ${fmt(w.guess, state.lang)}).`;
    } else if (w.guess > hi) {
      verdict = `Estimaste un poco más alto: el rango real está entre ${fmt(lo, state.lang)} y ${fmt(hi, state.lang)} de cada 1.000 (estimaste ${fmt(w.guess, state.lang)}).`;
    } else {
      verdict = `¡Muy cerca! Tu intuición (${fmt(w.guess, state.lang)}) cayó dentro del rango real: entre ${fmt(lo, state.lang)} y ${fmt(hi, state.lang)} de cada 1.000.`;
    }
    document.getElementById("wp-verdict").textContent = verdict;
    document.getElementById("wp-bar-guess-fill").style.width = `${(w.guess / 10).toFixed(1)}%`;
    document.getElementById("wp-bar-guess-val").textContent = `${fmt(w.guess, state.lang)} / 1.000`;
    document.getElementById("wp-bar-real-fill").style.width = `${(mid / 10).toFixed(1)}%`;
    document.getElementById("wp-bar-real-val").textContent = `${fmt(lo, state.lang)}–${fmt(hi, state.lang)}`;

    drawCrowd(document.getElementById("wp-crowd-canvas"), lo, hi, 100, true, w.to || "Tú", 0.46);

    if (w.kind === "progress") {
      const earlier = getCohort(w.country, targetYear - 30);
      const e5 = earlier ? earlier.m[Math.min(5, earlier.m.length - 1)] : null;
      document.getElementById("wp-real-note").textContent = e5
        ? `Treinta años antes (${targetYear - 30}), solo alrededor de ${fmt(e5, state.lang)} de cada 1.000 llegaban a los 5 años en ${countryName(w.country)} (UN WPP 2024).`
        : "Datos calculados a partir de UN WPP 2024 (sin decimales, con banda de incertidumbre provisional).";
    } else {
      document.getElementById("wp-real-note").textContent =
        `Calculado sobre la diagonal de cohorte real de UN WPP 2024 para ${countryName(w.country)} (${w.year} → ${REF_YEAR}). Este proyecto es sin fines de lucro y de código abierto: ayúdanos a mejorarlo.`;
    }
  }

  function syncButtons() {
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
    document.querySelectorAll("[data-theme-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeBtn === state.theme)));
    document.querySelectorAll("[data-dot-scale]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.dotScale) === state.dotScale)));
    document.querySelectorAll("[data-cmp-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cmpMode === state.cmpMode)));
    document.querySelectorAll("[data-preset-year]").forEach((b) => b.classList.toggle("active", Number(b.dataset.presetYear) === state.birthYear));
    for (const tab of ["compare", "family", "notables", "widget"]) {
      const btn = document.getElementById("tab-" + tab);
      const pnl = document.getElementById("panel-" + tab);
      const active = state.activeTab === tab;
      btn.setAttribute("aria-selected", String(active));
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
      b.addEventListener("click", () => { state.cmpMode = b.dataset.cmpMode; renderAll(); })
    );
    document.querySelectorAll("[data-preset-year]").forEach((b) =>
      b.addEventListener("click", () => {
        state.birthYear = Number(b.dataset.presetYear);
        state.scrubAge = REF_YEAR - state.birthYear;
        renderAll();
      })
    );

    const setYear = (yr) => {
      state.birthYear = Math.max(1926, Math.min(2025, yr));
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

    for (const tab of ["compare", "family", "notables", "widget"]) {
      document.getElementById("tab-" + tab).addEventListener("click", () => {
        state.activeTab = tab;
        track(`tab_opened:${tab}`);
        renderAll();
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
      document.getElementById("wc-status").textContent = "Enlace copiado (el nombre y saludo solo viajan en #w=v1).";
    });

    document.getElementById("wc-copy-iframe-btn").addEventListener("click", () => {
      syncWidgetCreator();
      const embedUrl = window.location.origin + window.location.pathname + encodeWidgetHash(state.widgetCreator, true);
      const code = `<iframe src="${embedUrl}" title="Survivors Widget" width="100%" height="560" style="border:0;border-radius:12px;" sandbox="allow-scripts"></iframe>`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      track(`widget_created:${state.widgetCreator.kind}`);
      document.getElementById("wc-status").textContent = "Código <iframe> seguro (sandbox=\"allow-scripts\") copiado.";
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
        track("widget_join_cta_clicked");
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

    // Visible birthplace search (accent-folded)
    const searchInput = document.getElementById("place-search");
    const resultsUl = document.getElementById("search-results");
    const buildSearchIndex = () => {
      const items = [];
      for (const iso2 of Object.keys(DATA.countries)) {
        const c = DATA.countries[iso2];
        items.push({ label: countryName(iso2), search: fold(`${c.name_es} ${c.name_pt} ${c.name_en} ${iso2}`), supported: true, iso2, regionIdx: 0, tag: "País" });
        if (ADMIN1_PREVIEW[iso2]) {
          ADMIN1_PREVIEW[iso2].slice(1).forEach((r, i) => {
            items.push({ label: `${r.replace(/\s*\(.*\)/, "")}, ${countryName(iso2)}`, search: fold(`${r} ${c.name_es} ${c.name_en}`), supported: true, iso2, regionIdx: i + 1, tag: "Región (Fase 2)" });
          });
        }
      }
      for (const s of MAP_SHAPES.filter((m) => !m.supported)) {
        items.push({ label: s.name, search: fold(`${s.name} ${s.iso2}`), supported: false, iso2: s.iso2, name: s.name, tag: "Solicitar país" });
      }
      return items;
    };

    searchInput.addEventListener("input", () => {
      const q = fold(searchInput.value);
      if (!q) { resultsUl.hidden = true; return; }
      const hits = buildSearchIndex().filter((it) => it.search.includes(q)).slice(0, 7);
      resultsUl.innerHTML = "";
      if (hits.length === 0) { resultsUl.hidden = true; return; }
      for (const hit of hits) {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = `<span>${hit.label}</span><span class="search-tag">${hit.tag}</span>`;
        btn.addEventListener("click", () => {
          searchInput.value = hit.label;
          resultsUl.hidden = true;
          if (hit.supported) {
            state.unsupported = null;
            state.country = hit.iso2;
            state.regionIdx = hit.regionIdx;
          } else {
            state.unsupported = { iso2: hit.iso2, name: hit.name };
          }
          renderAll();
        });
        li.appendChild(btn);
        resultsUl.appendChild(li);
      }
      resultsUl.hidden = false;
    });

    document.getElementById("close-request-btn").addEventListener("click", () => {
      state.unsupported = null;
      searchInput.value = "";
      renderAll();
    });
    document.getElementById("request-form").addEventListener("submit", (e) => {
      e.preventDefault();
      document.getElementById("request-feedback").textContent =
        "Voto registrado localmente en el prototipo (no se envió ningún dato a internet).";
    });
    document.getElementById("req-sponsor-btn").addEventListener("click", () => {
      supportDialog.showModal();
    });
    document.getElementById("req-csv-btn").addEventListener("click", () => {
      document.getElementById("request-feedback").textContent =
        "Demógrafos y colaboradores podrán enviar un archivo CSV + ficha de fuentes sin escribir código Rust.";
    });

    // Family form & hash sharing
    document.getElementById("family-add-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.family.length >= 6) return;
      const lbl = document.getElementById("fam-label").value.trim();
      const yr = Number(document.getElementById("fam-year").value);
      const iso = document.getElementById("fam-country").value;
      if (!lbl || isNaN(yr)) return;
      state.family.push({ label: lbl.slice(0, 18), year: Math.max(1950, Math.min(2025, yr)), country: iso });
      document.getElementById("fam-label").value = "";
      renderFamily();
    });

    document.getElementById("copy-family-link").addEventListener("click", () => {
      const hash = encodeFamilyHash();
      window.history.replaceState(null, "", hash);
      const url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      document.getElementById("copy-status").textContent = "Enlace guardado en la barra de direcciones (" + hash + ")";
    });

    document.getElementById("receiver-reset-btn").addEventListener("click", () => {
      document.getElementById("receiver-banner").hidden = true;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    });

    // Timeline playback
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
      renderAll();
      state.playTimer = setInterval(() => {
        if (state.scrubAge >= maxAge) {
          clearInterval(state.playTimer);
          state.playing = false;
        } else {
          state.scrubAge += 1;
        }
        renderAll();
      }, 95);
    };
    document.getElementById("play-timeline-btn").addEventListener("click", togglePlay);

    // Sources & Provenance Dialog
    const dialog = document.getElementById("sources-dialog");
    const openDialog = (e) => {
      if (e) e.preventDefault();
      document.getElementById("dialog-body").innerHTML = `
        <p><strong>Fuente principal:</strong> ${DATA.vintage.source_name}.</p>
        <p><strong>Vigencia verificada:</strong> ${DATA.vintage.next_un_revision_note}</p>
        <p><strong>Fórmula exacta (diagonal de Lexis):</strong> <code>S(c, a) = ∏ (1 − q(k, c + k))</code> para <code>k = 0 .. a − 1</code>.</p>
        <p><strong>Cobertura y proyecciones:</strong> Los años 1950–${EST_END} son estimaciones oficiales de la ONU; ${EST_END + 1}–${REF_YEAR} son proyecciones de variante media, señaladas en la franja bajo la línea del tiempo.</p>
        <p><strong>Bandas provisionales (Fase 0):</strong> El rango mostrado en este prototipo es provisional para evaluar la comprensión de los puntos a medio tono; la versión 1 calibrará los márgenes contra HMD, IPUMS y <code>censobr</code>.</p>
        <p><strong>Supervivencia vs. residencia:</strong> Mide supervivencia biológica en cualquier lugar del mundo aplicando tasas del país de origen (no descuenta emigración).</p>
      `;
      dialog.showModal();
    };
    document.getElementById("open-provenance-btn").addEventListener("click", openDialog);
    document.getElementById("open-sources-link").addEventListener("click", openDialog);
    document.getElementById("close-dialog-btn").addEventListener("click", () => dialog.close());

    // ?variants=1 A/B test controls
    document.getElementById("variant-name").addEventListener("change", (e) => {
      state.customBrand = true;
      document.getElementById("brand-title").textContent = e.target.value;
      renderFamily();
    });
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
    const SURFACE_LABELS = {
      landing_map: "Mapa y buscador de lugar",
      cohort_crowd: "Multitud de puntos y rango",
      timeline_coverage: "Línea del tiempo y cobertura",
      compare: "Comparar generaciones",
      family_view: "Vista familiar (#f=v1)",
      notables: "Memoria compartida (21+)",
      widget_creator: "Creador de widgets (#w=v1)",
      widget_player: "Tarjeta interactiva (adivina)",
      general: "Comentario general",
    };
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
        activeFbSurface = btn.dataset.feedbackSurface || "general";
        document.getElementById("fb-surface-badge").textContent =
          `Sección: ${SURFACE_LABELS[activeFbSurface] || activeFbSurface}`;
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
      const payload = buildFeedbackPayload();
      if (!payload.comment) {
        document.getElementById("fb-status").textContent = "Por favor escribe un breve comentario antes de enviar.";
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
      document.getElementById("fb-status").textContent = "Se abrió GitHub con el reporte pre-llenado.";
    });

    document.getElementById("fb-copy-btn").addEventListener("click", () => {
      const payload = buildFeedbackPayload();
      if (!payload.comment) {
        document.getElementById("fb-status").textContent = "Por favor escribe un breve comentario antes de copiar.";
        return;
      }
      sessionFeedbackLog.push(payload);
      document.getElementById("download-session-fb-btn").hidden = false;
      const text = JSON.stringify(payload, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      document.getElementById("fb-status").textContent = "JSON copiado. Puedes pegarlo en WhatsApp o correo para revisión.";
    });

    document.getElementById("fb-save-local-btn").addEventListener("click", () => {
      const payload = buildFeedbackPayload();
      if (!payload.comment) {
        document.getElementById("fb-status").textContent = "Por favor escribe un breve comentario antes de guardar.";
        return;
      }
      sessionFeedbackLog.push(payload);
      document.getElementById("download-session-fb-btn").hidden = false;
      downloadJsonl(sessionFeedbackLog);
      document.getElementById("fb-comment").value = "";
      refreshFbPreview();
      document.getElementById("fb-status").textContent =
        `Guardado (${sessionFeedbackLog.length} nota(s) en esta sesión) y descargado en .jsonl.`;
    });

    document.getElementById("download-session-fb-btn").addEventListener("click", () => {
      if (sessionFeedbackLog.length > 0) downloadJsonl(sessionFeedbackLog);
    });

    window.addEventListener("resize", () => renderAll());
  }

  initFromUrl();
  bindEvents();
  renderAll();
})();
