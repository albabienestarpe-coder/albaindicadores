# Branding: lectura visual pregunta por pregunta

La evaluación de branding incorpora ocho apartados de diseño con imágenes reales de `public/data/Diseño e infraestructura`: identidad visual, logotipo, modelo de sillón, isla, cantidad de sillones, distribución, elementos visuales y ubicación. El catálogo actual contiene 33 imágenes.

Cada apartado muestra las alternativas y sus imágenes, conteo, porcentaje y base de respuestas de la sede seleccionada. Las imágenes pueden ampliarse mediante un diálogo accesible, con cierre por Escape. Los máximos se destacan; los empates permanecen como empates. La lectura para decidir orienta la revisión sin convertir una preferencia de encuesta en una decisión de inversión.

El enlace se realiza por grupo y número de opción. No se interpreta «Opción 4» como cuatro sillones. Una respuesta ambigua no recibe imagen. Si existe una imagen pero el CSV no publica un conteo para esa alternativa y sede, se muestra «Sin dato publicado»; no se asigna cero. Si el archivo no está disponible se identifica su ausencia.

La galería se comparte con la vista original de Diseño. `/api/design-assets` enumera únicamente las ocho carpetas conocidas y devuelve las rutas públicas de imágenes; no recibe rutas de filesystem del usuario. La lectura conserva la protección de acceso existente y no escribe archivos. El manifiesto se obtiene dinámicamente y se comparte durante la sesión.

Las explicaciones de indicadores permanecen disponibles: significado, fórmula, fuente, base, ejemplo actual y límites. Se distingue el resumen de notas 4–5 de la distribución completa del concepto. La comprensión/asociación continúa sin medición directa. El cuestionario original es necesario para interpretar los extremos de las escalas.

No se alteran CSV, imágenes originales, numeración de propuestas ni cálculos. Las pruebas cubren conteos reales, imágenes visibles, empates, opciones sin dato, respuestas ambiguas, ampliación, cambio de sede y tamaños de pantalla.
