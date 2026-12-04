# Fieldwork · Python practice lab

[Practica en el laboratorio bilingüe](https://aamarciales.github.io/fieldwork-python/)

El laboratorio conserva los temas prácticos del [handbook de Datalumina](https://python.datalumina.com). Puedes alternar **English**, **Español** y **English + Español** sin perder el código que estás escribiendo. Las lecturas, los ejemplos y los retos son material de práctica original.

## Taller BRIX · agentes y orquestación

[Abre el primer reto desde tu teléfono](https://aamarciales.github.io/fieldwork-python/?case=brix-first). GitHub Pages sirve la lectura y el editor. Al pulsar **Ejecutar** por primera vez, el navegador descarga el motor de Python. Las prácticas y la guía incorporada funcionan con el Mac apagado. Tus borradores y tu avance se guardan en el navegador de cada dispositivo.

**Agentes BRIX** contiene 28 ejercicios en siete talleres. Empieza por una función para consultar ventas. Continúa con memoria y frescura, una receta de etiquetado de campañas y el contrato de herramientas MCP. Practica flujos de artículos y diseños antes de coordinar especialistas y evaluar sus resultados en un conjunto reservado. Los ejercicios usan datos ficticios y respuestas de modelo preparadas para reproducir y comparar las decisiones. En el selector del taller se conservan los accesos a instalar Python y configurar VS Code.

Para ejecutar un ejemplo con un modelo real en tu computadora, descarga [agente_brix.py](agente_brix.py) y ejecuta `python3 agente_brix.py`. El agente llama una herramienta que lee el brief local de una campaña ficticia y redacta su respuesta con el resultado. El programa incluye instrucciones en español e inglés y requiere acceso a la API de OpenAI.

Las referencias de diseño están en [patrones de flujos de Anthropic](https://www.anthropic.com/research/building-effective-agents), [orquestación con el SDK de OpenAI](https://openai.github.io/openai-agents-python/multi_agent/), [llamadas a herramientas](https://developers.openai.com/api/docs/guides/function-calling) y [arquitectura MCP](https://modelcontextprotocol.io/docs/learn/architecture).

## Practicar

1. Elige una lección. Lee «Antes de practicar», predice el resultado y escribe Python en el editor.
2. Pulsa **Ejecutar** para ver la salida o **Comprobar salida** para compararla con el ejercicio. Las cadenas y los resultados esperados conservan su escritura original al cambiar de idioma.
3. Pulsa **Guía de la lección** y pregunta por el ejercicio. La guía incluida funciona sin conexión. En **Apuntes** encontrarás explicaciones y vocabulario. El contador bajo el editor muestra los espacios iniciales de la línea activa. Tab sangra, Mayús+Tab reduce la sangría y Esc sale del editor.

El progreso se guarda en el navegador para la dirección que usas. La página pública y la versión local tienen progresos independientes. También puedes abrir index.html directamente en el navegador.

## Tutor de OpenAI

1. En tu Mac, [descarga el proyecto](https://github.com/aamarciales/fieldwork-python/archive/refs/heads/main.zip), descomprímelo y abre **Conectar tutor.command**. También puedes abrir Terminal en la carpeta del proyecto y ejecutar `python3 tutor.py`. Necesitas Python 3.
2. Pega tu clave de OpenAI cuando Terminal te la pida y pulsa Intro. La entrada es invisible. El proceso mantiene la clave en memoria. Se abrirá el laboratorio local con el tutor conectado.
3. Para trabajar en la **página pública** desde ese Mac, abre **Guía de la lección → Conectar OpenAI**. Copia el **código de sesión** que muestra Terminal. Si el navegador pide permiso para acceder a la red local, concédelo para usar el conector. También puedes usar la pestaña local que abrió el iniciador.
4. Escribe tu pregunta. El tutor recibe los datos del ejercicio, tu código, la última ejecución y los mensajes recientes de ese ejercicio. Cada pregunta conectada usa tu cuenta de API. Cierra el proceso con Ctrl+C al terminar.

El conector escucha en 127.0.0.1 y usa la API Responses con store=false. Puedes configurar OPENAI_API_KEY en el entorno del proceso o usar la entrada oculta. FIELDWORK_MODEL permite cambiar el modelo (por defecto gpt-4.1-mini). En otro dispositivo, la guía incluida funciona enseguida. Para respuestas de OpenAI se necesita el conector en el dispositivo que abre la página.

## Créditos

Handbook de Dave Ebbelaar / Datalumina. El motor incluido es [Pyodide 0.27.7](https://github.com/pyodide/pyodide/tree/0.27.7), con CPython y su biblioteca estándar. [Licencia del motor](https://github.com/pyodide/pyodide/blob/0.27.7/LICENSE).

## Casos prácticos de IA

**Casos de IA** abre siete historias con 32 ejercicios de Python. Cada taller empieza con datos concretos y termina con una decisión que podrías aplicar en otra situación. Hay ejemplos de recepción de leche, inspección visual de envases, lecturas ausentes, soporte, facturas con OCR, tiempos de espera y entrenamiento de un clasificador. [Empezar con la recepción de leche](https://aamarciales.github.io/fieldwork-python/?case=milk-collection).

En la guía, **Pregunta libre** abre una conversación con OpenAI que conserva su hilo al cambiar de lección mientras la página está abierta. **Ejercicio actual** incluye el código que estás editando y la salida de la última ejecución.

## Diccionario

Selecciona una palabra en una lectura o enunciado en inglés para abrir su ficha. Verás acepciones, información gramatical y el pasaje traducido. **Preguntar al tutor** permite interpretar el sentido concreto de esa palabra o expresión en la frase.

La selección léxica incorporada adapta entradas de *English–español FreeDict+WikDict dictionary*, edición 2026.11.26, publicada por Karl Bartel. Se filtraron y abreviaron acepciones y se conservaron etiquetas gramaticales del [diccionario fuente](https://download.freedict.org/dictionaries/eng-spa/2026.11.26/). Datos de [Wiktionary](https://www.wiktionary.org/) vía [DBnary](https://kaiko.getalp.org/about-dbnary/) y [WikDict](https://www.wikdict.com/). La adaptación de estas entradas se distribuye con la misma licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
