# Survivors: propuesta para una revisión crítica

**Fecha:** 16 de diciembre de 2026 · **Versión 2** (sustituye a la del 15 de diciembre)  
**Para qué es este documento:** explicar qué queremos construir, qué queremos lograr, cómo sabremos si lo logramos y qué nos haría detenernos. Está escrito para quien lo lea con escepticismo: si algo no convence, eso es justo lo que necesitamos saber antes de escribir una sola línea de código.

---

## En un minuto

*Survivors* (nombre provisional) será un sitio web gratuito, sin publicidad y de código abierto que responde con datos oficiales una pregunta íntima:

> **«De todas las personas que nacieron en mi región el mismo año que yo, ¿cuántas seguimos aquí?»**

La respuesta se ve como una multitud de 1.000 puntos que representa a toda esa generación: encendidos quienes siguen, apagados quienes faltan y a medio tono los casos en que los datos no permiten saberlo con certeza. Alrededor de esa imagen, el sitio cuenta *cuándo* se fue perdiendo a quienes faltan, *cómo se compara* con otra región, con otra época o con la propia familia, y *cuánta certeza* respalda cada cifra.

* **Alcance inicial:** 10 países y unas 285 regiones —seis países con registros históricos de referencia internacional (Estados Unidos, Canadá, Japón, Suecia, Francia y España) y cuatro latinoamericanos que reúnen cerca de dos tercios de la población de la región (México, Colombia, Brasil y Argentina)—, generaciones nacidas desde 1926, en español, portugués e inglés.
* **Para quién:** personas mayores que quieren ver lo que su generación atravesó; familias que conversan entre generaciones; migrantes que comparan su lugar de origen con el de destino; docentes y periodistas que necesitan explicar con datos confiables.
* **Lo que no es:** no predice cuándo morirá nadie, no pide datos personales y no muestra la causa de muerte de ninguna persona.
* **Lo que pedimos:** crítica franca, contactos con especialistas en demografía y con docentes, y personas de 60 años o más dispuestas a probarlo.

## 1. Por qué vale la pena

**La cifra más citada se entiende mal.** La «esperanza de vida de 1950» suele leerse como lo que vivió quien nació ese año, pero no lo es: supone que ese bebé pasaría toda su vida con la medicina de 1950. En realidad enfrentó la mortalidad infantil de 1950, la medicina de 1970 a los 20 años y la pandemia de 2020 a los 70. Seguir a cada generación año por año —lo que en demografía se llama *cohorte*— corrige ese error. Pocas herramientas públicas hacen este cálculo, y menos aún por región y en español o portugués.

**El progreso no se ve.** Entre 1950 y 1955, en América Latina, cerca de 1 de cada 8 bebés moría antes de cumplir un año; entre 2005 y 2010, menos de 1 de cada 40 (Naciones Unidas). Vacunas, agua potable, antibióticos y atención del parto salvaron a millones de personas, pero una tabla no lo transmite. Una multitud de 1.000 puntos en la que uno mismo está incluido, sí: la investigación en comunicación de riesgos muestra que este tipo de gráfico mejora la comprensión, también entre personas poco habituadas a los números y entre adultos mayores.

**La desigualdad se esconde en los promedios.** Nacer el mismo año en dos regiones de un mismo país puede significar probabilidades de sobrevivir muy distintas. Esa brecha está en las estadísticas oficiales, pero casi nunca se muestra a escala humana.

**Por qué ahora.** Hay datos abiertos de calidad (Naciones Unidas 2024, bases históricas como la Human Mortality Database y, para América Latina, LAMBdA); los navegadores pueden hacer el cálculo sin servidores costosos, y la programación asistida por IA abarata la construcción.

## 2. La experiencia, paso a paso

1. **Año y lugar.** Se escribe el año de nacimiento y el lugar, o se elige en el mapa; al mover el año, el mapa se colorea según cuántos de esa generación siguen vivos en cada país. El país se sugiere según el idioma del navegador. Sin registro, correo ni contraseña.
2. **La respuesta, en personas.** Por ejemplo: «De cada 1.000 bebés nacidos en Antioquia en 1985, entre A y B siguen aquí». Un punto de color cálido representa a quien consulta. *(Este documento no incluye cifras de ejemplo: las primeras se publicarán junto con su verificación.)*
3. **Cuándo y por qué.** Una línea de tiempo, del nacimiento a hoy, muestra en qué edades se fue perdiendo a parte de la generación —mortalidad infantil, violencia, epidemias, vejez— con hitos históricos documentados y con fuente.
4. **Comparar.** Mismo año, otra región («Chocó frente a Bogotá»); mismo lugar, otra época («nacer aquí en 1950 frente a 1990»); un país de referencia (Japón, Suecia); o la propia familia: abuela, madre e hija en un solo gráfico.
5. **Memoria compartida (desde los 21 años).** Personas conocidas nacidas cerca del mismo año y lugar —quienes siguen aquí y quienes ya partieron—, con enlace a su biografía. La selección combina filtros automáticos y revisión humana.

Quien nació en un país aún no incluido puede tocarlo en el mapa para votar por su incorporación, pedir aviso, apadrinarlo o aportar datos.

**Cómo llegará a la gente sin pagar publicidad.** Casi nadie consulta solo su propio año: busca el de su madre, su hermana o su mejor amiga, y lo comparte. Por eso cada vista tiene su propio enlace y la vista previa en WhatsApp ya muestra la respuesta. Los otros dos canales son las aulas —quien enseña y adopta una herramienta suele reutilizarla cada curso— y los medios y boletines de divulgación, que recomiendan proyectos visuales rigurosos. El mapa completo, además, convierte la decepción («mi país no está») en participación.

## 3. Qué queremos lograr y cómo lo mediremos

**Así se vería el éxito** (escenas ilustrativas, no resultados):

* Una profesora de sociales en Medellín proyecta «Antioquia: nacer en 1950 frente a nacer en 1990», y la clase dedica la hora a discutir por qué cambió tanto.
* Una periodista de Recife compara a los nacidos en 1980 en Pernambuco y en Santa Catarina para una nota sobre desigualdad, enlaza la vista exacta y cita el conjunto de datos.
* Una mujer de 78 años en Guadalajara pone en un mismo gráfico su generación, la de su hija y la de su nieta; la conversación en la mesa pasa de las cifras a los recuerdos: el sarampión, el agua, el primer hospital del pueblo.
* Un demógrafo en Córdoba (Argentina) detecta un error en una provincia; la corrección se publica con su nombre y la fecha.

Para comprobar si nos acercamos a eso, nos fijamos metas medibles. Son modestas a propósito: preferimos cumplirlas a prometer de más.

| Objetivo | Cómo lo sabremos a los 6 meses |
| :--- | :--- |
| **1. Comprensión y conversación.** Que cualquier persona entienda en un minuto cuánto cambió la supervivencia en su lugar y en su generación, y lo converse con los suyos. | Entre 5.000 y 25.000 visitantes. De quienes respondan dos preguntas voluntarias y anónimas, al menos 6 de cada 10 dicen haber aprendido algo nuevo y la mitad, haberlo comentado con alguien. En las pruebas, la mayoría de las personas de 60 años o más completa la consulta sin ayuda. |
| **2. Uso educativo y periodístico.** Una herramienta confiable para explicar el cambio demográfico y la desigualdad entre regiones. | Piloto con 5 docentes en al menos 2 países; 3 guías de clase publicadas en español y portugués; al menos 2 medios o instituciones educativas que lo usen o lo enlacen. |
| **3. Rigor verificable.** Que cada cifra pueda comprobarse. | Informe público de validación: las cifras nacionales de los 6 países con registros históricos difieren como máximo 0,5 puntos porcentuales de las tablas de referencia; las regionales se contrastan con censos. Revisión externa de al menos dos especialistas en demografía. |
| **4. Un bien público duradero.** Que el trabajo sirva aunque el sitio desaparezca. | Datos abiertos (supervivencia por país, región, año de nacimiento, sexo y edad, con rangos y fuentes) con identificador permanente (DOI) para citarlos; código abierto y documentado para que otras personas puedan continuarlo. |
| **5. Crecer con la comunidad, a costo mínimo.** | 2 o 3 países nuevos elegidos por votación pública; de 3 a 8 colaboradores externos; infraestructura de 0 a 30 dólares al mes; primeros donantes recurrentes. |

**Qué nos haría detenernos o cambiar de rumbo** (lo dejamos escrito de antemano):

* Si una región no supera la validación, no se publica: el sitio muestra solo la cifra nacional hasta corregirla.
* Si en las pruebas la mayoría de las personas mayores vive la experiencia como angustiante más que esclarecedora, se rediseña antes del lanzamiento.
* Si a los 6 meses no hay uso educativo ni colaboradores, el proyecto queda como recurso estático de costo casi nulo (sitio, datos y código abiertos) y no se invierte más en él.

## 4. Objeciones razonables y nuestras respuestas

**«¿No es morboso?»** La pregunta es cuántos seguimos aquí, no cuándo vamos a morir: el sitio no hace predicciones personales. El diseño pone en primer plano a quienes siguen y el progreso que lo hizo posible. El tono se probará con personas mayores antes del lanzamiento; si no funciona, se cambia.

**«¿Son exactas las cifras?»** Depende del lugar y de la época, y por eso el sitio lo muestra en vez de esconderlo. Cada cifra va con un rango y sin decimales engañosos. La línea de tiempo indica qué años provienen de registros directos de la región, cuáles se estiman a partir de datos nacionales y cuáles se modelan. Los años más recientes, mientras no haya datos observados, usan proyecciones oficiales de la ONU, señaladas como tales.

**«¿No existe ya algo así?»** Hay calculadoras de esperanza de vida, simulaciones como las de FlowingData (solo para Estados Unidos) y bases técnicas excelentes como la Human Mortality Database u Our World in Data. No conocemos ninguna que combine el cálculo por generación, las regiones de cada país, América Latina en su idioma, la incertidumbre visible y la comparación familiar. Si existe, preferimos colaborar a duplicar.

**«¿Qué pasa con mis datos?»** No hay cuentas, cookies ni anuncios. Las consultas no se asocian a ninguna persona; solo se cuentan visitas en total. La comparación familiar no se guarda en ningún servidor: viaja dentro del enlace, y solo si quien la creó decide compartirla.

**«¿Por qué usar inteligencia artificial?»** Porque abarata la programación y el ordenamiento de datos oficiales hoy dispersos. Pero la IA no garantiza nada por sí sola: cada cálculo tiene pruebas automáticas que lo contrastan con cifras oficiales publicadas, y las decisiones de método, los textos sensibles y la lista de personas conocidas pasan por revisión humana. Las personas responsables del proyecto figurarán con nombre en el sitio.

**«¿Por qué sin fines de lucro, y cómo se sostiene?»** Un sitio sobre la vida y la muerte financiado con anuncios o rastreadores perdería la confianza de las personas mayores, de los docentes y de los voluntarios. Por eso será sin fines de lucro y de código abierto, alojado por un patrocinador fiscal: una organización sin fines de lucro ya constituida que recibe las donaciones y publica sus cuentas, lo que evita crear una fundación propia hasta que el proyecto lo justifique. Como es un sitio estático, cuesta entre 0 y 30 dólares al mes; se financia con donaciones pequeñas, la opción de «apadrinar un país» y becas de datos abiertos y educación. (La deducción de impuestos depende del país del patrocinador: con uno estadounidense, solo aplica en Estados Unidos.) Si el proyecto se detuviera, el sitio y los datos podrían seguir en línea durante años a costo casi nulo.

## 5. Cómo funciona por dentro

* **Método.** El cálculo sigue a cada generación año por año (la «diagonal de Lexis»). Para quienes nacieron antes de 1950 en países sin registros completos, se usan modelos demográficos clásicos (relacionales de Brass) anclados en tablas históricas latinoamericanas (LAMBdA) y en censos, con rangos más amplios.
* **Fuentes.** Para Estados Unidos, Canadá, Japón, Suecia, Francia y España: la Human Mortality Database, sus bases regionales y las oficinas de estadística (INE, INSEE, SCB, Eurostat). Para México, Colombia, Brasil y Argentina: las series de la ONU (2024) combinadas con las de CONAPO/INEGI, DANE, IBGE e INDEC.
* **Supervivencia, no residencia.** La cifra indica cuántos de los nacidos en ese lugar siguen vivos en cualquier parte del mundo, no cuántos viven todavía allí.
* **Verificación independiente.** Además de las pruebas automáticas (por ejemplo, que la supervivencia nunca aumente con la edad), las cifras regionales se contrastan con censos que registran el lugar de nacimiento: contar en censos sucesivos a las personas nacidas en una región el mismo año permite comprobar si el cálculo es razonable.
* **Ligero y rápido.** La página inicial pesa menos que una foto; los datos de cada país (de 50 a 120 KB) se descargan solo al elegirlo. Funciona en teléfonos modestos y con conexión lenta.
* **Accesible.** Letra grande, alto contraste y tema claro por defecto; búsqueda escrita además del mapa; respeto por la opción de «reducir movimiento» del teléfono.
* **Abierto a colaborar.** Cada país nuevo vive en una carpeta independiente con un verificador automático. Un especialista puede aportar tablas en una hoja de cálculo, sin programar.

## 6. Plan a seis meses

* **Meses 1 y 2 — Prototipo verificable.** Cifras nacionales de los 10 países y regionales para los que tienen mejores datos (al menos 4). Primer informe de validación. Pruebas con 8 a 10 personas (la mitad de 60 años o más) y con 5 docentes.
* **Meses 3 y 4 — Lanzamiento.** Español, portugués e inglés; comparaciones entre regiones, épocas y familia; tarjetas para compartir; guías de clase; datos abiertos con DOI; patrocinio fiscal activo.
* **Meses 5 y 6 — Consolidación.** Las demás regiones, a medida que superen la validación; 2 o 3 países nuevos por votación; revisión externa publicada; informe público de lo que funcionó y lo que no.
* **Después.** Si las metas se cumplen: cubrir el resto de América Latina con colaboradores de cada país, buscar acuerdos con los institutos de estadística para actualizar los datos cada año y hacer del conjunto de datos una referencia citada en aulas y redacciones. Si no se cumplen, se aplica lo dicho en la sección 3.

## 7. Lo que pedimos a quien lee

1. **Crítica franca.** ¿Qué haría falta ver para confiar en una cifra del sitio? ¿Y qué le haría desconfiar?
2. **Contactos.** Especialistas en demografía (por ejemplo, del CELADE-CEPAL o de universidades de la región), docentes de ciencias sociales y periodistas de datos.
3. **Pruebas.** Personas de 60 años o más dispuestas a una sesión de 30 minutos.
4. **Más adelante, apoyo.** Una donación pequeña o el apadrinamiento de un país, cuando exista el prototipo verificado.

## 8. Preguntas abiertas

1. Al imaginar los 1.000 puntos de su propia generación, ¿predomina la curiosidad, la gratitud o la incomodidad? ¿Qué palabras harían sentir acogida y no alarma?
2. ¿A quién se lo enviaría, y qué tendría que mostrar la vista previa del mensaje para que valga la pena abrirlo?
3. ¿Qué hitos de su país o región esperaría ver en la línea de tiempo?
4. Sobre las personas conocidas de cada generación: ¿qué datos, además del nombre, el oficio y la edad, ayudan a recordarlas con respeto?
5. ¿El nombre «Sobrevivientes» le parece adecuado, o evoca otras cosas (conflictos, enfermedades, programas de televisión)? ¿Sonaría mejor algo como «Seguimos aquí»?

---

*Fuentes citadas:* Naciones Unidas, *World Population Prospects* (mortalidad infantil en América Latina, 1950–1955 y 2005–2010). M. Galesic, R. García-Retamero y G. Gigerenzer (2009), «Using icon arrays to communicate medical risks: Overcoming low numeracy», *Health Psychology* 28(2): 210–216. LAMBdA, Latin American Mortality Database (Universidad de Wisconsin-Madison). Human Mortality Database (mortality.org).

*Gracias por leer con ojo crítico. Cada observación se incorporará al plan antes de construir la primera versión.*
