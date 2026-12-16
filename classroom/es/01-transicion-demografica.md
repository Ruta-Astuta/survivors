# 01 · La transición demográfica: leer una generación a lo largo del tiempo

**Nivel sugerido:** últimos años de secundaria / bachillerato y educación de adultos (adaptable)  
**Duración:** 50–60 min (puede dividirse en dos sesiones de 30 min)  
**Materias:** Ciencias Sociales, Geografía, Matemática, Educación Ciudadana  
**Pregunta guía:** ¿Qué cambia cuando seguimos a una misma generación a lo largo de su vida en lugar de mirar solo un año?

## Conexiones curriculares

* **Ciencias Sociales / Geografía:** transición demográfica, estructura por edades, interpretación de fuentes estadísticas y series históricas.
* **Matemática:** proporciones, rangos, lectura de gráficos, comparación de intervalos.
* **Educación Ciudadana:** uso crítico de datos públicos, privacidad, comunicación responsable de cifras.
* **Lengua:** explicar con palabras propias un fenómeno a partir de evidencia y distinguir hecho, estimación y proyección.

## Objetivos de aprendizaje

Al terminar la clase, cada estudiante podrá:

1. Explicar la diferencia entre una medida de **período** y una medida de **cohorte** (seguir a quienes nacieron en un mismo año y lugar).
2. Leer la multitud de puntos y la línea de tiempo para obtener el rango de personas que siguen vivas en un lugar y año de nacimiento, expresado como proporción de cada 1.000 (o de cada 100).
3. Identificar la cinta de cobertura y las etiquetas de procedencia (registrado, estimado, retrocálculo, proyección) y explicar qué le dicen sobre la confianza del dato.
4. Usar lenguaje de proporciones y diferencias, sin afirmaciones contrafactuales sobre personas fallecidas.

## Enlaces estables y modo proyector

Rutas de producción (estables):

* Ruta de cohorte: `/{lang}/{iso2}/{region?}/{birth_year}` — por ejemplo `/es/co/1950` o `/pt/br/1980`, y la raíz por idioma `/es` o `/pt`.
* Panel de novedades y fuentes: `/es/novedades` y `/pt/novidades`.
* Creador de tarjetas interactivas: `/es/widget-creator` y `/pt/widget-creator`.
* **Modo proyector:** agrega `?theme=projector` a cualquier ruta, por ejemplo `/es/co/1950?theme=projector`. Usa letra grande y alto contraste, sin depender del puntero.

Prototipo Fase 0 (vista previa para probar hoy):

* `https://ruta-astuta.github.io/survivors/?lang=es&theme=projector`
* Parámetros del prototipo: `lang=es|pt|en`, `c=` país (por ejemplo `CO`, `BR`, `MX`), `y=` año de nacimiento, `scale=100` o `scale=1000`. La cadena de parámetros se conserva al compartir el enlace.

> Elige el año de nacimiento deslizando el control en pantalla. No escribas cifras de resultados en la hoja de ejercicios: cada grupo anota las que la aplicación calcula y muestra.

## Antes de empezar: cuidado, duelo y reglas de la sección 21+

* La herramienta habla de cuántas personas de una generación siguen vivas. Avísalo al inicio y ofrece a cada estudiante la opción de trabajar con años de nacimiento ficticios o de país, sin compartir su año ni su lugar personal.
* Si alguien del grupo está viviendo un **duelo**, no lo señales en público: recuérdale que puede hacer pausa o trabajar en pareja con otra cohorte. Ten a mano el protocolo de bienestar de tu centro.
* La sección de **personas notables (21+)** solo se muestra en cohortes de 21 años o más; incluye personas vivas y fallecidas, **sin causa ni forma de muerte**, y nunca se abre para menores de 21. Si la usas, explica esa regla antes de proyectarla.
* La aplicación no usa cookies, no muestra publicidad y no hace solicitudes a terceros. Las rutas de fuentes y novedades abren enlaces externos solo cuando se hace clic.

## Materiales

* Computadora, tableta o proyector con navegador; una hoja de trabajo o cuaderno por grupo.
* Impresión de esta guía con `classroom/print.css` si se entrega en papel.
* Acceso a `https://ruta-astuta.github.io/survivors/?lang=es&theme=projector` (o a la ruta de producción si ya está disponible).

## Secuencia de clase

| Tiempo | Momento | Qué hace el docente | Qué hace el estudiantado |
| :--- | :--- | :--- | :--- |
| 0–5 min | Apertura | Formula la pregunta guía y presenta el cuidado sobre duelo y datos personales. | Escucha, pregunta dudas y decide si trabaja con datos propios o ficticios. |
| 5–15 min | Exploración guiada | Proyecta una cohorte con `?theme=projector`. Señala línea de tiempo, multitud de puntos, leyenda y etiqueta «Datos a …». | Observa y describe qué representan los puntos sólidos, los puntos a medio tono y los atenuados. |
| 15–30 min | Trabajo en parejas | Acompaña a cada pareja a elegir un país y un año, cambiar entre 100 y 1.000 puntos y mover la línea de tiempo por dos edades distintas. | Anota dos rangos observados con la forma «entre A y B de cada 1.000» y el año de cada lectura. Prueba la vista de tabla accesible. |
| 30–40 min | Procedencia e incertidumbre | Pide leer la cinta de cobertura y las etiquetas de procedencia; explica período frente a cohorte. | Clasifica cada tramo observado como registrado, estimado, retrocálculo o proyección, y explica qué le genera más duda. |
| 40–50 min | Comparación y discusión | Abre la comparación del mismo lugar treinta años antes o de dos lugares con el mismo año. Recuerda la regla de intervalos superpuestos. | Compara rangos, redacta una frase de diferencia con «más de cada 1.000» y evita afirmaciones contrafactuales. |
| 50–60 min | Cierre y ticket de salida | Recoge el ticket de salida y resume la diferencia entre contexto histórico y explicación analítica de una curva. | Completa el ticket de salida de forma individual. |

### Nota sobre capas históricas

Si la capa opcional de **contexto histórico** (`HistoricalHighlight`) está activa, explica que son datos editoriales aprobados por personas revisoras para dar contexto. No explican por sí mismos una caída de la curva: las anotaciones de mortalidad (`ShockAnnotation`) son otra capa analítica, vinculada a una desviación detectada y a una explicación demográfica citada. La popularidad mediática de un hecho nunca explica una curva.

## Preguntas para la discusión

1. ¿Por qué seguir a una generación a lo largo del tiempo da una respuesta distinta a mirar un solo año?
2. ¿Qué diferencia hay entre un punto sólido y uno a medio tono? ¿Qué deberías decir en voz alta si tu rango es «entre A y B»?
3. Si dos rangos se superponen, ¿es correcto afirmar que un lugar «va mejor» que otro? ¿Por qué sí o por qué no?
4. ¿Qué te dice la etiqueta de proyección sobre el futuro? ¿Por qué no debemos presentarla como un hecho cerrado?
5. ¿Qué preguntarías antes de compartir una captura de pantalla de esta herramienta en redes sociales?

## Evaluación: ticket de salida y rúbrica

**Ticket de salida (5 min, individual):**

1. Explica con tus palabras la diferencia entre cohorte y período.
2. Escribe un rango que hayas observado hoy, con su lugar, año y etiqueta de procedencia, usando «entre A y B de cada 1.000».
3. Completa: «Cuando los intervalos de dos lugares se superponen, la comparación…».

**Rúbrica (3 niveles):**

| Criterio | Logrado (3) | En proceso (2) | Inicial (1) |
| :--- | :--- | :--- | :--- |
| Lectura de la cohorte | Distingue cohorte de período y ubica el rango en la línea de tiempo. | Distingue ambos conceptos con apoyo del docente. | Confunde período y cohorte. |
| Precisión de los datos | Cita rango, año, lugar y procedencia tal como aparecen en pantalla. | Cita el rango con un dato faltante. | Inventa o redondea cifras sin indicarlo. |
| Lenguaje responsable | Usa proporciones y evita contrafactuales; reconoce incertidumbre. | Usa proporciones con algún desliz de lenguaje. | Presenta el dato como certeza absoluta o como destino individual. |

## Extensiones

* Pide a cada grupo escribir un párrafo de tres oraciones para un periódico escolar, con un titular responsable y una fuente citada.
* Si el centro usa el creador de tarjetas (`/es/widget-creator`), un grupo puede preparar una pregunta de adivinanza para otra clase sin incluir nombres ni saludos con datos personales en la ruta.

## Impresión

Imprime esta lección con `classroom/print.css` (tamaño A4 o Carta, sin encabezados del navegador). Para proyectar, usa la ruta con `?theme=projector` y modo de movimiento reducido si el sistema lo permite.
