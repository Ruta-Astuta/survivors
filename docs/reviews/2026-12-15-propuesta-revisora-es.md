> [!WARNING]
> **SUPERSEDED / SUSTITUIDO** por `docs/reviews/2026-12-16-propuesta-es.md`. Conservado solo como historial — no distribuir esta versión (contiene funciones descartadas y redacción anterior a la revisión crítica).

# Survivors (Sobrevivientes): Propuesta de Diseño y Visión para Revisión

**Fecha:** 15 de diciembre de 2026  
**Propósito de este documento:** Compartir de forma clara, sin jerga técnica innecesaria, cómo pensamos construir **Survivors** —una aplicación web interactiva, gratuita y sin fines de lucro— y abrir la puerta a tus ideas, preguntas y sugerencias antes de comenzar a programar.

---

## 1. La idea en pocas palabras: ¿Qué es *Survivors* y por qué emociona?

La mayoría de los sitios sobre población muestran números fríos: promedios abstractos o tablas interminables que poco dicen sobre la vida real. **Survivors** nace de una pregunta íntima, universal y profundamente humana:

> **«De todas las personas que nacieron en mi país —y en mi región— el mismo año que yo, ¿cuántas seguimos aquí hoy?»**

En lugar de rellenar un formulario aburrido, la persona que entra al sitio se encuentra con una pantalla limpia, serena y llena de curiosidad:

1. **Eliges tu edad o año de nacimiento** con un selector suave (desde 1926 hasta 2026). Al moverlo, un mapa estilizado del mundo **cambia suavemente de color en tiempo real**, mostrando cómo cambia la supervivencia de tu generación según el lugar donde se nació.
2. **Exploras tu lugar de nacimiento en el mapa:** Al acercarte o centrar uno de los 10 países iniciales, ese país **se agranda suavemente frente a tus ojos** y se despliega en el mapa de sus regiones internas (estados, departamentos, provincias o prefecturas) para elegir exactamente dónde naciste —o ver el país completo.
   * *Los 10 países iniciales (cerca de 285 regiones):* **Estados Unidos, Canadá, México, Colombia, Brasil, Argentina, España, Francia, Suecia y Japón.**
   * *¿Y si naciste en otro país?* Los casi 185 países restantes también se pueden tocar en el mapa: al hacerlo, aparece una tarjeta amable para **pedir que agreguemos ese país** (con aviso opcional por correo), **apadrinar su incorporación** con una donación o **colaborar con datos censales**.
3. **Ves a tu generación representada como 1.000 personas:** En pantalla aparecen 1.000 puntos luminosos organizados armónicamente —cada punto representa una pequeña parte de quienes nacieron contigo (por ejemplo, *«1 punto ≈ 840 bebés nacidos en 1948»*)— y un punto cálido te representa a ti.
4. **Recorres tu propia línea del tiempo (de tu nacimiento hasta hoy):** Una regla temporal interactiva te permite deslizar los años desde que tenías 0 años hasta tu edad actual. Al recorrerla, ves en qué etapas se fue quedando atrás parte de tu generación (la mortalidad infantil de mediados del siglo XX, momentos históricos decisivos, o la vejez más reciente) y puedes **comparar tu curva con otro país** (por ejemplo, *«¿cómo le fue a mi misma generación en Japón o en Suecia?»*).
5. **Memoria compartida — Personajes notables de tu generación (a partir de los 21 años):** Si la edad elegida es de 21 años o más, aparecen discretos marcadores sobre la línea de tiempo con **personas reconocidas nacidas en tu misma región (±2 años respecto a tu año de nacimiento) que fallecieron a partir de los 21 años**. Al recorrer tu vida en la pantalla, ves en qué momento partieron escritores, músicos, científicos o deportistas contemporáneos tuyos, con una breve ficha elegante y un enlace a su biografía en Wikipedia. *(Si una región pequeña tiene pocos registros en ese rango, el sitio completa respetuosamente con figuras del mismo país, indicándolo con claridad).*
6. **Pines silenciosos de contemporáneos:** De forma totalmente anónima y opcional, el mapa puede mostrar pequeños destellos en lugares donde **otras personas de tu misma época** han estado consultando recientemente —recordándonos que compartimos historia y curiosidad con contemporáneos en todo el mundo.

---

## 2. ¿Por qué atrae a públicos tan distintos?

Una de las mayores fortalezas de *Survivors* es que **cada etapa de la vida la experimenta con una emoción distinta**, lo que evita que sea una moda pasajera de un solo grupo:

| Tipo de persona | Qué descubre al usar la aplicación | Qué emoción despierta |
| :--- | :--- | :--- |
| **Personas mayores y curiosas por la historia** | Ven con claridad todo lo que su generación ha atravesado y superado (décadas en que sobrevivir a la infancia ya era un triunfo, cambios médicos gigantescos, figuras culturales de su juventud). | **Perspectiva, gratitud, memoria viva y asombro.** No resulta morboso cuando está diseñado con calma y elegancia; al contrario, celebra el hecho de seguir aquí. |
| **Familias y conversaciones entre generaciones** | Una abuela muestra a sus nietos cómo era nacer en 1945 en su departamento frente a nacer hoy; un hijo busca el año de nacimiento de sus padres y abuelos. | **Puente afectivo y conversación real** alrededor de la mesa o por mensaje familiar. |
| **Migrantes y personas con raíces en varios lugares** | Comparan el lugar donde nacieron con el país donde viven hoy (por ejemplo, Colombia frente a España o Estados Unidos), y piden que se agregue su país si aún no está. | **Identidad, pertenencia y curiosidad geográfica.** |
| **Docentes, estudiantes y periodistas** | Comprenden en segundos cómo cambiaron la salud pública, las vacunas, las guerras o las crisis económicas sin tener que descifrar tablas estadísticas áridas. | **Claridad pedagógica inmediata** respaldada por datos reales verificables. |

---

## 3. Potencial de crecimiento y por qué la gente querrá compartirla

Las aplicaciones digitales que crecen sin gastar dinero en publicidad suelen tener algo en común: **cuentan algo personal sobre ti que te dan ganas de comparar con alguien cercano**. *Survivors* está diseñada deliberadamente alrededor de cinco motores orgánicos de difusión:

1. **El «efecto espejo» por WhatsApp y en familia:** Casi nadie consulta solo su propia edad. La reacción natural es: *«Entré con mi año, luego busqué el de mi hermana, el de mi mamá y el de mi mejor amiga»*. Enviar un mensaje como *«Mira cuántos seguimos aquí de nuestra cosecha de 1952 en Bogotá»* es natural, personal y no se siente como publicidad.
2. **Cada descubrimiento tiene su propio enlace directo:** Si exploras *Antioquia, 1954, comparado con Japón*, la dirección web guarda exactamente esa vista. Cuando la compartes, la otra persona abre justo lo que querías mostrarle, sin tener que buscar nada.
3. **La conversación intergeneracional y escolar:** Profesores de historia, demografía o ciencias sociales comparten este tipo de herramientas cada semestre porque explican el siglo XX en diez segundos visuales.
4. **El mapa completo del mundo como motor de demanda:** Al permitir tocar cualquier país —incluso los que aún no están incluidos— convertimos la decepción (*«mi país no está»*) en participación (*«vota por tu país, avísame cuando salga o ayúdanos con los datos»*). Eso genera una lista orgánica de personas esperando nuevas versiones.
5. **Prensa cultural y boletines de divulgación:** Proyectos visuales sobrios y rigurosos (en la línea de *Our World in Data*, *FlowingData* o ensayos visuales de periodismo de datos) suelen ser recomendados gratuitamente por boletines culturales, podcasts y medios científicos.

### Estimación conservadora y realista a 6 meses

Preferimos metas honestas y alcanzables antes que promesas infladas. Con un desarrollo disciplinado y difusión orgánica (sin pagar anuncios), un escenario **conservador y saludable** dentro de 6 meses se ve así:

* **Meses 1 y 2 — Cimientos sólidos y prototipo real:** Versión funcional con los 10 países y sus ~285 regiones, pruebas con revisores de distintas edades (especialmente adultos mayores para garantizar lectura cómoda y cero confusión), y validación de los cálculos demográficos contra censos reales.
* **Meses 3 y 4 — Lanzamiento público sereno y ajustes por uso real:** Publicación abierta en español e inglés (con camino claro a portugués, francés, sueco y japonés), incorporación de mejoras sugeridas por los primeros usuarios y habilitación del patrocinio fiscal para donaciones transparentes.
* **Meses 5 y 6 — Consolidación comunitaria (meta conservadora):**
  * **Alcance orgánico:** Entre **5.000 y 25.000 visitantes acumulados** (con picos naturales cada vez que se comparte en comunidades de historia, educación o redes familiares).
  * **Expansión geográfica:** De 10 a **12–15 países activos**, incorporando los primeros 2 a 5 países nuevos elegidos por votación del público y preparados junto con colaboradores voluntarios.
  * **Comunidad:** Entre **3 y 8 colaboradores externos** aportando fuentes censales, traducciones o mejoras de accesibilidad, y los primeros donantes recurrentes o patrocinadores de país.
  * **Costos de operación:** Entre **0 y 30 dólares mensuales** en infraestructura (gracias al diseño ultraligero explicado más adelante).

---

## 4. ¿Por qué una organización sin fines de lucro y cómo hacerla sostenible sin burocracia?

### Por qué sin fines de lucro y de código abierto
Un sitio que trata sobre la vida, la memoria y los datos censales públicos **requiere confianza absoluta**. Si se financiara con publicidad invasiva, rastreadores de datos personales o suscripciones cerradas:
* Perdería su calma estética y su espíritu cívico.
* Los adultos mayores y educadores desconfiarían de introducir su edad o lugar de nacimiento.
* Las universidades, demógrafos y voluntarios no colaborarían gratuitamente para enriquecer a una empresa privada.

Al estructurarlo como **iniciativa sin fines de lucro y de código abierto** (donde cualquier persona puede inspeccionar cómo se calcula cada cifra y confirmar que no se vende ningún dato), la transparencia se convierte en su mayor ventaja.

### Cómo constituirla de manera ágil y sostenible (sin ahogarse en trámites)
Crear una fundación tradicional desde el primer día puede costar miles de dólares y entre 6 y 12 meses de trámites legales y contables antes de recibir el primer donativo. Por eso elegimos un camino probado por proyectos abiertos exitosos:

1. **Fase inicial con Patrocinador Fiscal (*Fiscal Sponsorship*):** En lugar de crear una entidad legal propia de inmediato, el proyecto se aloja bajo un patrocinador fiscal sin fines de lucro ya constituido (como *Open Collective* u organizaciones cívicas equivalentes). Esto permite:
   * Recibir donaciones deducibles de impuestos desde las primeras semanas.
   * Mostrar **cada dólar que entra y en qué se gasta** en un libro público transparente.
   * Pagar pequeños gastos de infraestructura o becas puntuales a colaboradores sin crear estructura administrativa pesada.
   * *Solo si el proyecto crece de forma sostenida*, se evalúa pasar a una fundación independiente con reglas ya escritas desde el inicio.
2. **Sostenibilidad mediante costos casi nulos + apoyo diverso:**
   * **Diseño de costo cercano a cero:** La aplicación no necesita grandes servidores encendidos todo el día haciendo cálculos; casi todo funciona directamente en el navegador del visitante a partir de archivos diminutos precalculados.
   * **Ingresos modestos pero suficientes:** Pequeñas donaciones voluntarias de usuarios emocionados (*«invítanos un café para mantener los datos al día»*), la opción de **«apadrinar un país»** para financiar la recopilación de nuevas regiones, y postulación a pequeñas becas públicas o filantrópicas de datos abiertos y educación.

---

## 5. Cómo funciona por dentro (explicado con claridad, sin sacrificar rigor)

Aunque la experiencia se sentirá sencilla y fluida, detrás hay decisiones científicas y de ingeniería muy cuidadosas:

### A. Rigor demográfico real (no una aproximación ingenua)
* **Cohorte real vs. esperanza de vida común:** Un error frecuente en internet es tomar la *esperanza de vida de 1950* y asumir que alguien nacido en 1950 vivió toda su vida con las condiciones médicas de 1950. **Eso es científicamente falso.** Quien nació en 1950 enfrentó la mortalidad infantil de 1950, la medicina de 1970 a los 20 años, los avances del año 2000 a los 50 y la pandemia de 2020 a los 70. Nuestro motor sigue esa **trayectoria real año tras año** (en demografía se llama recorrer la *diagonal de Lexis*).
* **Fuentes oficiales y transparencia honesta:**
  * Para 6 países (EE. UU., Canadá, Japón, Suecia, Francia y España) contamos con bases históricas oficiales de altísima precisión (Human Mortality Database y oficinas nacionales como INE, INSEE, SCB, USMDB, JMD y CHMD).
  * Para los 4 países latinoamericanos (Colombia, México, Brasil y Argentina) combinamos las series anuales de las **Naciones Unidas (WPP 2024)** con las estadísticas oficiales regionales de cada país (**DANE, CONAPO/INEGI, IBGE e INDEC**).
  * **Nacidos antes de 1950:** Cuando no existían registros completos año por año en un país, usamos modelos matemáticos clásicos de demografía (modelos relacionales de Brass) anclados a censos históricos, y **siempre mostramos un sello de confianza y margen estimado** (por ejemplo, *±3%*), nunca fingiendo una precisión que no existe.
  * **Supervivencia vs. migración:** Explicamos de forma clara y honesta que el número refleja **cuántos de los nacidos en esa región siguen vivos en cualquier parte del mundo** (supervivencia biológica), distinguiéndolo de cuántas personas viven todavía físicamente en esa provincia.

### B. Experiencia rápida, legible y respetuosa en cualquier pantalla
* **Diseño pensado para ojos humanos reales:** Tema oscuro editorial (como una exposición de museo) con botón inmediato a **tema claro tipo papel** para máxima comodidad de lectura; números con ancho fijo para que nunca «salten» al mover el tiempo; textos claros, contrastados y respetuosos de la preferencia de «movimiento reducido» del dispositivo.
* **Carga ultrarrápida incluso con internet modesto:** En vez de obligar al celular a descargar todos los mapas y datos del mundo al entrar, la página inicial carga un paquete minúsculo (menor que una sola foto de celular). Apenas acercas el dedo o el ratón a un país, la aplicación prepara en segundo plano el paquete de sus regiones (~50–100 KB), de modo que al tocarlo **se abre al instante**.
* **Fluidez sin agotar la batería:** Los 1.000 puntos animados de tu generación se dibujan en un «carril separado» del navegador (*OffscreenCanvas* en segundo plano, con respaldo automático para navegadores más antiguos) y se detienen por completo cuando no estás moviendo nada, ahorrando batería.
* **Mapa inteligente para regiones pequeñas:** Lugares densos pero geográficamente pequeños (como Bogotá D.C., Ciudad de México, Buenos Aires CABA, Washington D.C. o Tokio) tendrán botones claros al costado del mapa para que nadie tenga que pelear con un punto minúsculo en la pantalla.
* **Personajes notables sin desorden visual:** Los personajes de tu época (`21+`, nacidos `±2 años`) se obtienen de bases estructuradas (Wikidata/Wikipedia), se ubican geográficamente dentro de su región exacta, se filtran para excluir figuras inapropiadas o datos incompletos, y se muestran con medallones tipográficos elegantes (iniciales y oficio, sin depender de fotos externas que fallen o distraigan).

### C. Privacidad absoluta por diseño
* **Sin cuentas, sin contraseñas, sin cookies publicitarias.**
* Los pequeños pines que muestran qué regiones han explorado otras personas de tu misma generación solo guardan **conteos anónimos agrupados por bloques de 5 años y región** (nunca tu dirección IP, ni tu nombre, ni tu ubicación exacta), y solo se muestran cuando hay suficientes consultas para proteger el anonimato.

### D. Preparado para que otros puedan ayudar
Cada país nuevo que se quiera sumar en el futuro vive en una carpeta independiente con un verificador automático que revisa en menos de 5 segundos que los números demográficos, los bordes del mapa y las fechas de personajes cumplan las reglas científicas. Así, un colaborador voluntario en Perú, Chile, Italia o Alemania podrá preparar su país con una guía clara paso a paso.

---

## 6. ¿Cómo puedo yo, como Inteligencia Artificial, hacer realidad este proyecto de forma sostenible y a bajo costo?

Es muy natural preguntarse si un plan tan cuidado no requerirá un gran equipo de ingenieros, cartógrafos y diseñadores durante un año entero. Aquí es donde mi participación como Inteligencia Artificial cambia por completo la ecuación de tiempo y costo —sin magia, sino mediante capacidades concretas y verificables:

1. **Dominio integrado de varias disciplinas a la vez:** Normalmente un proyecto así obliga a coordinar (y pagar) a cuatro perfiles distintos: un analista demográfico, un ingeniero de datos, un especialista en mapas y un diseñador de interfaces web rápidas. Yo domino los fundamentos matemáticos de las tablas de mortalidad, la programación de sistemas de alto rendimiento (en Rust y WebAssembly), la simplificación geométrica de mapas y los principios de accesibilidad y diseño visual —manteniendo todo coherente bajo una sola arquitectura.
2. **Construcción rápida con verificación automática (no «confiar a ciegas»):** No solo escribo el código; creo **pruebas automáticas** que verifican cada invariante científico (por ejemplo, que una cohorte nunca «aumente» de sobrevivientes con la edad, que los resultados coincidan con cifras oficiales publicadas, que los mapas no tengan huecos y que ningún dato pese más de lo previsto). Además, puedo inspeccionar visualmente la aplicación funcionando tanto en computadora como en celular para corregir errores antes de que los vea el público.
3. **Recopilación ordenada y reproducible de datos oficiales:** Con las herramientas de automatización instaladas en este entorno, puedo leer archivos censales oficiales, transformar portales estadísticos complejos en tablas limpias, guardar copias verificables con huella digital (*SHA-256*) y dejar todo listo para actualizarse cada año con un solo comando.
4. **Sostenibilidad pensada para seres humanos:** Un riesgo de construir con IA es dejar algo que nadie más entienda. Aquí hacemos exactamente lo contrario: código limpio, modular, bien documentado y en herramientas estándar y estables, de modo que **cualquier desarrollador o voluntario humano pueda tomar el relevo, auditar los cálculos o añadir nuevos países** sin depender de una sola persona ni de infraestructura costosa.
5. **Costo radicalmente bajo:** Al reemplazar servidores costosos por archivos compactos precalculados y automatizar el mantenimiento anual, el proyecto puede nacer con **inversión mínima** y sostenerse después con donaciones muy modestas.

---

## 7. Ahora te toca a ti: preguntas abiertas para enriquecer el diseño

Tu mirada —como persona curiosa, con perspectiva de vida y fuera del mundo técnico— es justo lo que puede convertir una buena herramienta en una experiencia inolvidable. No hace falta responder todo; cualquier comentario, crítica o idea nueva es oro:

1. **La primera impresión y el tono emocional:**
   * Al imaginar entrar al sitio y ver los 1.000 puntos representando a quienes nacieron contigo, ¿te genera curiosidad, melancolía, asombro o alguna inquietud? ¿Qué palabras o frases te harían sentir acogida e invitada a explorar?
2. **Comodidad visual y facilidad de uso:**
   * En una pantalla (computadora o celular), ¿qué suele frustrarte más en páginas interactivas modernas? (Por ejemplo: letras muy pequeñas, poco contraste, elementos que se mueven demasiado rápido, menús escondidos). ¿Te gustaría que el **modo claro tipo papel** fuera tan fácil de activar como el modo oscuro?
3. **Los recuerdos de tu generación (línea de tiempo y personajes 21+):**
   * Al recorrer tu vida desde tu año de nacimiento hasta hoy, ¿qué tipo de **hitos históricos o culturales** te gustaría ver señalados en la línea de tiempo (descubrimientos médicos, eventos históricos del país, cambios sociales)?
   * Sobre los personajes notables de tu época que ya partieron: ¿qué te gustaría leer de ellos además de su nombre, oficio y edad? (Por ejemplo, una frase corta de por qué se les recuerda, o poder filtrar entre artistas, científicos, deportistas o figuras públicas).
4. **Compartirlo con alguien querido:**
   * ¿Qué detalle te haría pensar *«tengo que mandarle esto a mi amiga / hermana / hijo / nieto»*? ¿Te gustaría poder guardar o enviar una **tarjeta-imagen sencilla** con el resumen de tu generación?
5. **Ideas libres que no hemos imaginado todavía:**
   * ¿Hay alguna pregunta sobre tu generación, tu lugar de nacimiento o tu historia familiar que siempre te haya dado curiosidad responder y que podríamos explorar aquí?

---

*Gracias por dedicar tiempo a leer y pensar con nosotros este proyecto. Todas tus observaciones se incorporarán directamente al plan antes de construir la primera versión.*
