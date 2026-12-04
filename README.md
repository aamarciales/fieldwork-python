# Fieldwork · Python practice lab

[Practica en el laboratorio bilingüe](https://aamarciales.github.io/fieldwork-python/)

El laboratorio conserva los temas prácticos del [handbook de Datalumina](https://python.datalumina.com). Puedes alternar **English**, **Español** y **English + Español** sin perder el código que estás escribiendo. Las lecturas, los ejemplos y los retos son material de práctica original.

## Taller BRIX · agentes y orquestación

[Abre el primer reto desde tu teléfono](https://aamarciales.github.io/fieldwork-python/?case=brix-first). GitHub Pages sirve la lectura y el editor. Al pulsar **Ejecutar** por primera vez, el navegador descarga el motor de Python. Las prácticas y la guía incorporada funcionan con el Mac apagado. Puedes guardar el avance en tu cuenta privada de Cloudflare y retomar el mismo ejercicio desde otro dispositivo.

**Lecciones → Crear agentes → Taller BRIX** contiene 28 ejercicios en siete talleres. Empieza por una función para consultar ventas. Continúa con memoria y frescura, una receta de etiquetado de campañas y el contrato de herramientas MCP. Practica flujos de artículos y diseños antes de coordinar especialistas y evaluar sus resultados en un conjunto reservado. Los ejercicios usan datos ficticios y respuestas de modelo preparadas para reproducir y comparar las decisiones. En Bases de Python encontrarás la instalación de Python y la configuración de VS Code.

Para ejecutar un ejemplo con un modelo real en tu computadora, descarga [agente_brix.py](agente_brix.py) y ejecuta `python3 agente_brix.py`. El agente llama una herramienta que lee el brief local de una campaña ficticia y redacta su respuesta con el resultado. El programa incluye instrucciones en español e inglés y requiere acceso a la API de OpenAI.

Las referencias de diseño están en [patrones de flujos de Anthropic](https://www.anthropic.com/research/building-effective-agents), [orquestación con el SDK de OpenAI](https://openai.github.io/openai-agents-python/multi_agent/), [llamadas a herramientas](https://developers.openai.com/api/docs/guides/function-calling) y [arquitectura MCP](https://modelcontextprotocol.io/docs/learn/architecture).

## Practicar

1. Elige una lección. Lee «Antes de practicar», predice el resultado y escribe Python en el editor.
2. Pulsa **Ejecutar** para ver la salida o **Comprobar salida** para compararla con el ejercicio. Las cadenas y los resultados esperados conservan su escritura original al cambiar de idioma.
3. Pulsa **Tutor** y pregunta por el ejercicio. La guía incluida funciona sin conexión. En **Apuntes** encontrarás explicaciones y vocabulario. El contador bajo el editor muestra los espacios iniciales de la línea activa. Tab sangra, Mayús+Tab reduce la sangría y Esc sale del editor.

## Retomar en el teléfono o en la computadora

**Inicio** muestra el ejercicio que estabas practicando. En **Lecciones** puedes buscar por tema o filtrar por ruta. **Progreso** cuenta actividades completadas y muestra una barra por cada ruta. Una respuesta correcta o una salida que coincide con la esperada completa la actividad.

1. Abre la página de GitHub Pages en tu primer dispositivo. En **Progreso**, pulsa el control de la nube e introduce tu contraseña privada del tutor.
2. Si quieres seguir sincronizando después de cerrar la pestaña, marca **Sincronizar mi progreso en este dispositivo durante 30 días**. Este permiso solo da acceso a los datos de estudio. El acceso al tutor de OpenAI dura 12 horas en la pestaña.
3. Espera a ver **Sincronización al día**. Repite el inicio de sesión en el otro dispositivo y abre el ejercicio desde **Inicio**.

La aplicación guarda automáticamente el borrador de Python, los datos de entrada, la opción elegida en cada pregunta, su comprobación, los ejercicios completados, el último ejercicio y el idioma. El avance que ya existía en ese navegador se incorpora cuando lo conectas. Si dos dispositivos cambiaron el mismo borrador o respuesta sin conexión, el estado **Revisar cambios** permite comparar y elegir la versión que quieres conservar.

Mientras escribes, el navegador guarda el borrador inmediatamente. Tras una pausa de tres segundos, agrupa los cambios para enviarlos a Cloudflare. Una pestaña al día puede quedarse abierta sin generar consultas periódicas. Al abrirla, volver a ella o recuperar la conexión, busca el avance del otro dispositivo. Si tienes las dos pantallas abiertas y quieres actualizar una en ese momento, pulsa **Progreso → Sincronización al día → Sincronizar ahora**.

Sin conexión, el navegador conserva los cambios de la práctica abierta y los envía al recuperar la conexión con una sesión válida. Los archivos HTML abiertos desde el disco guardan su propio avance local. La sincronización entre dispositivos funciona en la página de GitHub Pages.

## Tutor de OpenAI

En la página pública, abre **Tutor → Entrar al tutor privado** e introduce la contraseña del tutor con tu gestor de contraseñas. La sesión dura 12 horas. La contraseña permite usar el tutor y la clave de OpenAI permanece como secreto del Worker de Cloudflare. Desde el teléfono solo necesitas conexión a Internet. Puedes cerrar la sesión en el panel de la guía.

Al enviar una pregunta, el modo Ejercicio actual comparte con OpenAI la pregunta, el ejercicio, el código del editor, la última ejecución y el contexto reciente. Pregunta libre comparte la conversación. Cada consulta en la nube utiliza la cuenta de API del propietario.

El conector local sigue disponible en **Usar conector del Mac** para quienes practican desde el archivo descargado: ejecuta `python3 tutor.py` e introduce la clave de OpenAI en Terminal. El enlace de sesión abre el laboratorio local.

## Rutas, proyectos y retos finales

Hay 256 actividades. Bases de Python tiene 152, IA aplicada 32, Operaciones de negocio 18 y Crear agentes 43 (28 de BRIX y 15 de proyectos). Los 11 retos finales reúnen dos proyectos integradores. Cada uno de los 44 ejercicios nuevos incluye tres pasos de ayuda y una explicación de la decisión que toma la solución. Practica con datos ficticios de un restaurante, conciliación de cobros, capacidad de atención, habilidades reutilizables, coordinación de especialistas y entregas web con revisión humana.

## Créditos

Handbook de Dave Ebbelaar / Datalumina. El motor incluido es [Pyodide 0.27.7](https://github.com/pyodide/pyodide/tree/0.27.7), con CPython y su biblioteca estándar. [Licencia del motor](https://github.com/pyodide/pyodide/blob/0.27.7/LICENSE).

## Casos prácticos de IA

**Lecciones → IA aplicada** abre siete historias con 32 ejercicios de Python. Cada taller empieza con datos concretos y termina con una decisión que podrías aplicar en otra situación. Hay ejemplos de recepción de leche, inspección visual de envases, lecturas ausentes, soporte, facturas con OCR, tiempos de espera y entrenamiento de un clasificador. [Empezar con la recepción de leche](https://aamarciales.github.io/fieldwork-python/?case=milk-collection).

En la guía, **Pregunta libre** abre una conversación con OpenAI que conserva su hilo al cambiar de lección mientras la página está abierta. **Ejercicio actual** incluye el código que estás editando y la salida de la última ejecución.

## Diccionario

Selecciona una palabra en una lectura o enunciado en inglés para abrir su ficha. Verás acepciones, información gramatical y el pasaje traducido. **Preguntar al tutor** permite interpretar el sentido concreto de esa palabra o expresión en la frase.

La selección léxica incorporada adapta entradas de *English–español FreeDict+WikDict dictionary*, edición 2026.11.26, publicada por Karl Bartel. Se filtraron y abreviaron acepciones y se conservaron etiquetas gramaticales del [diccionario fuente](https://download.freedict.org/dictionaries/eng-spa/2026.11.26/). Datos de [Wiktionary](https://www.wiktionary.org/) vía [DBnary](https://kaiko.getalp.org/about-dbnary/) y [WikDict](https://www.wikdict.com/). La adaptación de estas entradas se distribuye con la misma licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
