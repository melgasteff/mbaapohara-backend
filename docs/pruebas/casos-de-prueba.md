# Anexo E — Casos de prueba funcionales y matriz de trazabilidad (tarea 4.1)

Corte: **26/11/2026**. Este documento reúne los casos de prueba funcionales de Mbaapohara por requisito, la matriz que
une cada requisito con sus casos de uso (Anexo C) y sus pruebas, y el resultado de la corrida del 26/11.

## E.1. Alcance y método

- **Qué se prueba.** Cada requisito funcional (RF) y no funcional (RNF) de la Tabla 4, más el marco normativo
  (reportes y solicitudes de empresas) y la administración.
- **Cómo.** Un caso de prueba describe un escenario observable: precondición, pasos, resultado esperado. La mayoría
  está **automatizada**: la columna «Prueba» indica el archivo y la línea de la prueba que lo ejecuta. Lo que no tiene
  prueba automatizada se verificó **a mano contra el sistema en línea** (sección E.5).
- **Niveles.**
  - *e2e del backend* (Jest + Supertest): levantan la aplicación completa contra una base PostgreSQL de prueba aparte
    y la ejercen por HTTP. Son la evidencia principal de los requisitos funcionales.
  - *unitarias del backend* (Jest): reglas de negocio aisladas (validación de la reseña, tabla de decisión de la
    moderación, casos de uso con dobles de prueba).
  - *frontend* (Vitest): componentes y servicios de Angular con la API simulada.
- **Notación de la columna «Prueba».**
  - `e2e reviews:75` → `test/reviews.e2e-spec.ts`, línea 75 (backend).
  - `u decision-policy:14` → la prueba unitaria `decision-policy.spec.ts` del backend, línea 14.
  - `f my-reviews` → `src/app/**/my-reviews.spec.ts` del frontend.
- **Resultado.** «Pasa» significa que la prueba automatizada pasó en la corrida del 26/11 (sección E.2) o que la
  verificación manual dio lo esperado ese día.
- **Requisitos.** Son los de la Tabla 4 del documento del PFG (RF1 a RF7 y RNF1 a RNF4), con los casos de uso del
  Anexo C que les asigna la Tabla 5.

## E.2. Entorno y resultado de la corrida

| Elemento | Valor |
| --- | --- |
| Fecha | 26/11/2026 |
| Entorno | Node 22.23, PostgreSQL 16.15 local (base `mbaapohara_test`, recreada con las migraciones en cada corrida) |
| Backend | NestJS 10, Jest 29, Supertest 7 |
| Frontend | Angular 22, Vitest 5 |
| Sistema en línea | Frontend `https://mbaapohara-frontend.vercel.app`; API `https://mbaapohara-api.onrender.com` |

| Suite | Comando | Archivos | Pruebas | Resultado |
| --- | --- | --- | --- | --- |
| Backend, unitarias | `npm test` | 10 | 88 | 88 pasan, 0 fallan |
| Backend, e2e | `npm run test:e2e` | 13 | 115 | 115 pasan, 0 fallan |
| Frontend | `npx ng test --watch=false` | 48 | 248 | 248 pasan, 0 fallan (corrida del 28/11, con la pantalla de propuestas) |
| **Total** | | **71** | **451** | **451 pasan** |

## E.3. Requisitos considerados

Los requisitos y su redacción son los de la Tabla 4 del documento. Se agregan dos grupos de apoyo que no son
requisitos numerados: el marco normativo (MN) y la administración (ADM).

| ID | Requisito (Tabla 4) | Casos de uso (Anexo C) |
| --- | --- | --- |
| RF1 | Publicar reseñas laborales anónimas sobre una empresa o local comercial | UC8 |
| RF2 | Consultar las reseñas publicadas de cada empresa (directorio, perfil y propuestas con aprobación, según la Tabla 5) | UC1, UC2, UC11, UA4 a UA7 |
| RF3 | Evaluar el cumplimiento de los derechos laborales por categorías | UC8 |
| RF4 | Moderar automáticamente cada reseña antes de su publicación | UC15, UA1, UA10 |
| RF5 | Buscar y filtrar reseñas por local, cargo, tipo de contrato, modalidad y situación laboral | UC3 |
| RF6 | Visualizar indicadores agregados de las reseñas en un panel | UC4 |
| RF7 | Consultar información sobre los derechos laborales vigentes | UC5 |
| RNF1 | Preservar el anonimato del autor de cada reseña | UC6 y transversal |
| RNF2 | Informar de forma transparente el proceso de moderación | UC9, UC10, UC13 |
| RNF3 | Modularidad y escalabilidad para incorporar nuevas funcionalidades | — (diseño) |
| RNF4 | Seguridad y protección contra el abuso, compatibilidad con el celular y accesibilidad | UC7, UC14 y transversal |
| MN | Marco normativo: reportar una reseña y pedir su revisión como empresa (Constitución, art. 28) | UC12, UC14, UA2, UA3, UA11 |
| ADM | Administración de criterios y cuentas | UA8, UA9 |

## E.4. Casos de prueba

### RF1 — Publicar una reseña

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF1-01 | Sin sesión, enviar una reseña; leer el listado sin sesión | Publicar responde 401; leer es público | e2e reviews:70 | Pasa |
| CP-RF1-02 | Con sesión, publicar una reseña válida sobre un local aprobado | Queda publicada y aparece en el listado público, sin autor ni fechas exactas | e2e reviews:75; u review-use-cases:98 | Pasa |
| CP-RF1-03 | Publicar una segunda reseña sobre el mismo local; luego sobre otro local | La segunda en el mismo local responde 409; en otro local se acepta | e2e reviews:99; u review-use-cases:119 | Pasa |
| CP-RF1-04 | Enviar una reseña con criterios faltantes, calificación fuera de rango o textos cortos | 400 con un mensaje por cada problema | e2e reviews:107; u review:17, :29, :39 | Pasa |
| CP-RF1-05 | Textos «Lo bueno» y «A mejorar» con menos de 50 o más de 1.000 caracteres (sin contar espacios de los extremos) | La base los rechaza (`CHECK`) | e2e reviews-schema:74 | Pasa |
| CP-RF1-06 | Calificación fuera de 1 a 5; año con situación actual | La base rechaza; con situación actual se ignora el año | e2e reviews-schema:81; e2e reviews:125 | Pasa |
| CP-RF1-07 | Publicar con un cargo que no está en la lista | El cargo queda pendiente y la reseña lo muestra como «otro cargo» | e2e reviews:194; f review-form | Pasa |
| CP-RF1-08 | Publicar en un local no aprobado o con contenido inválido | No se guarda nada | u review-use-cases:112 | Pasa |
| CP-RF1-09 | En el asistente, enviar con datos faltantes; salir y volver | Dice qué falta sin deshabilitar el botón; retoma el borrador donde quedó | f publish-review | Pasa |
| CP-RF1-10 | Guardar una reseña con su versión y sus respuestas | Se guardan juntas y la versión publicada pertenece a la misma reseña | e2e reviews-schema:55, :89 | Pasa |

### RF3 — Evaluar el cumplimiento por categorías

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF3-01 | Pedir los criterios para escribir una reseña | Se listan por categoría, solo los activos y en el orden de la administración | e2e criteria:50, :67 | Pasa |
| CP-RF3-02 | Enviar una reseña sin responder todos los criterios activos, o con uno que no existe | Se rechaza: hay que responder todos los activos y solo esos (R7) | u review:29; e2e reviews:107 | Pasa |
| CP-RF3-03 | Responder un criterio con un valor distinto de Sí, En parte, No o No sé | Se rechaza (R2) | e2e reviews-schema:96 | Pasa |
| CP-RF3-04 | Ver una reseña publicada | Lleva la respuesta a cada criterio, que se despliega en el perfil | e2e reviews:75; f review-view | Pasa |
| CP-RF3-05 | Responder los criterios en el asistente | Una pregunta por vez; al elegir pasa a la siguiente y cierra la categoría completa | f publish-review; f criteria-progress | Pasa |

### RF2 — Consultar las reseñas de cada empresa: directorio y perfil

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF2-01 | Buscar «supermercado» con mayúsculas o tildes distintas | Encuentra la empresa sin distinguir mayúsculas ni tildes | e2e companies:143 | Pasa |
| CP-RF2-02 | Buscar por el nombre de un local o por el rubro | Devuelve la empresa del local o del rubro | e2e directory:140 | Pasa |
| CP-RF2-03 | Filtrar por grupo de rubro, departamento, ciudad y con o sin reseñas; ordenar | Aplica cada filtro; ordena por nombre, reseñas o calificación (las de menos de 3 reseñas, al final) | e2e directory:123, :134; e2e companies:150; f directory-filters | Pasa |
| CP-RF2-04 | Pedir los conteos de cada filtro | Cada conteo aplica los demás filtros y no el propio | e2e directory:161; f directory-filters | Pasa |
| CP-RF2-05 | Paginar y enviar filtros inválidos | Formato `{ data, total, page, pageSize }`; 400 si el filtro no es válido | e2e directory:150; e2e catalogs:16, :22 | Pasa |
| CP-RF2-06 | Ver el perfil de una empresa con 0, 1–2 y 3 o más reseñas | Con 0 no hay promedio; con 1–2, promedio sin distribución; con 3 o más, distribución y temas | e2e directory:108–116, :194, :208; f company-summary | Pasa |
| CP-RF2-07 | Pedir el perfil de una empresa sin aprobar | 404 para el público | e2e directory:213; e2e companies:69 | Pasa |
| CP-RF2-08 | Proponer una empresa con su primer local, con y sin sesión | Sin sesión, 401; con sesión, quedan pendientes; valida rubro y ciudad | e2e companies:43, :46, :52 | Pasa |
| CP-RF2-09 | Proponer una empresa con un nombre que ya existe con otras mayúsculas o tildes | Se rechaza por repetida | e2e companies:59 | Pasa |
| CP-RF2-10 | Proponer un local en una empresa aprobada; un local repetido en la misma empresa | El local queda pendiente; el repetido se rechaza | e2e companies:121, :136 | Pasa |
| CP-RF2-11 | Catálogos: departamentos, distritos, rubros, contratos y modalidades | 18 departamentos y 263 distritos del INE; ciudades filtrables por departamento; 404 y 400 con ids inválidos | e2e catalogs:27, :32, :40, :48 | Pasa |
| CP-RF2-12 | En el paso 1 del asistente, proponer una empresa que no está, o un local de una empresa elegida | El enlace lleva al formulario (con el nombre buscado o la empresa elegida); se envía a la API y avisa que queda pendiente; si la API la rechaza por repetida, muestra el motivo | f propose-place; f publish-review; f companies-api | Pasa |

### RF4 — Moderación

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF4-01 | Una crítica a la empresa sin datos personales | Se publica | e2e moderation:49; u decision-policy:46 | Pasa |
| CP-RF4-02 | Un texto con un teléfono o un correo | Se rechaza por regla (DP), sin consultar el modelo ni gastar | e2e moderation:54; u keyword-local-rules; u evaluate-text:44 | Pasa |
| CP-RF4-03 | El modelo da 0,85 o más en una categoría distinta de ACU | Se rechaza con el mensaje de la categoría de mayor confianza | e2e moderation:62; u decision-policy:25 | Pasa |
| CP-RF4-04 | Una acusación de delito (ACU) con confianza 0,15 o más | Va a revisión humana, aunque supere 0,85; el umbral no cambia el de las demás categorías | u decision-policy:14, :20 | Pasa |
| CP-RF4-05 | Confianza entre 0,50 y 0,85; insulto de la lista o texto repetido | Va a revisión humana | u decision-policy:31, :35 | Pasa |
| CP-RF4-06 | El modelo falla, no hay clave o se alcanzó el tope de gasto | Va a revisión humana; con el tope no se consulta el modelo | e2e moderation:67; e2e reviews:162; u evaluate-text:52, :61; u decision-policy:40 | Pasa |
| CP-RF4-07 | Moderar un texto | Al modelo se envían solo los dos textos de la reseña | u evaluate-text:68 | Pasa |
| CP-RF4-08 | Registrar cada decisión | El registro guarda la huella SHA-256, nunca el texto, y suma el gasto del mes | e2e moderation:71; u evaluate-text:34 | Pasa |
| CP-RF4-09 | El administrador abre la cola de revisión | Ve la versión en revisión con las señales del modelo y sin el autor; una cuenta común recibe 403 | e2e moderation-queue:56, :64; f moderation-queue | Pasa |
| CP-RF4-10 | El administrador publica una reseña en revisión | Queda visible, sale de la cola y el registro guarda al administrador | e2e moderation-queue:80; u moderation-queue:57 | Pasa |
| CP-RF4-11 | El administrador rechaza con un motivo | La persona ve el motivo en «Mis reseñas»; si había una versión publicada, sigue visible | e2e moderation-queue:99; u moderation-queue:70; f reject-form | Pasa |
| CP-RF4-12 | Decidir una versión que ya se decidió o que no existe | No se vuelve a decidir ni se registra otra vez | u moderation-queue:78 | Pasa |
| CP-RF4-13 | El administrador revisa los cargos propuestos | Los ve pendientes y los aprueba o rechaza; uno pendiente no sale en la lista pública | e2e moderation-queue:117; e2e reviews-schema:118 | Pasa |

### RF5 — Búsqueda y filtros de reseñas

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF5-01 | Filtrar reseñas por situación, contrato, modalidad, ciudad y empresa, con paginación | Devuelve solo las que cumplen cada filtro | e2e reviews:205 | Pasa |
| CP-RF5-02 | Ordenar por recientes, mejor y peor | Por defecto, las recientes primero | e2e directory:220 | Pasa |
| CP-RF5-03 | Pedir los conteos por opción de cada filtro en el perfil | Cada opción lleva su conteo, aplicando los demás filtros; exige la empresa | e2e directory:227, :247 | Pasa |
| CP-RF5-04 | Un cargo sin aprobar | No aparece en los conteos | e2e directory:241 | Pasa |
| CP-RF5-05 | Abrir el perfil con filtros en la URL, incluso valores que no existen | Lee la URL, descarta lo inválido y agrupa los locales por ciudad | f review-filters | Pasa |

### RF6 — Panel de indicadores

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF6-01 | Pedir el panel sin reseñas | Lista todos los criterios activos, sin valores | e2e insights:82 | Pasa |
| CP-RF6-02 | Con 2 reseñas | No muestra valores, conteos ni promedio (D11) | e2e insights:91; f panel | Pasa |
| CP-RF6-03 | Con 3 o más reseñas | Cuenta Sí, En parte y No, y el % de «Sí» sin contar «No sé» (R9) | e2e insights:101; f panel | Pasa |
| CP-RF6-04 | Reseñas sin publicar o de empresas o locales sin aprobar | No se cuentan | e2e insights:113 | Pasa |
| CP-RF6-05 | Filtrar por rubro, grupo, departamento y ciudad del local | Cuenta solo las reseñas de locales de ese lugar | e2e insights:121; f panel | Pasa |
| CP-RF6-06 | Filtros inválidos o desconocidos | 400 | e2e insights:138 | Pasa |
| CP-RF6-07 | Revisar la respuesta del panel | No lleva datos de la persona ni de la empresa | e2e insights:132 | Pasa |

### RF7 — Derechos laborales

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF7-01 | Consultar el derecho laboral vinculado a un criterio (`/derechos#JL07`) | Muestra el contenido y el artículo de ley del criterio, dentro de su categoría | f rights | Pasa |
| CP-RF7-02 | Revisar que cada criterio de la reseña tenga su derecho | Los 23 criterios, en su categoría y en orden, con explicación y fuente (R10) | f rights | Pasa |
| CP-RF7-03 | Recorrer la página «Conocé tus derechos» | Cada enlace del índice tiene su sección y la página lleva a las demás páginas informativas | f info-pages | Pasa |

### RNF1 — Anonimato del autor y datos mínimos

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RNF1-01 | Crear una cuenta con correo, contraseña y la aceptación de los términos | Se crea solo con esos datos y la respuesta no lleva la contraseña | e2e auth:16 | Pasa |
| CP-RNF1-02 | Registrarse sin aceptar los términos, con una contraseña débil o con campos que no existen | 400 en cada caso | e2e auth:30, :33, :36; f auth | Pasa |
| CP-RNF1-03 | Registrar dos veces el mismo correo, con espacios o mayúsculas distintas | El correo se normaliza y el segundo registro se rechaza | e2e auth:24, :39 | Pasa |
| CP-RNF1-04 | Revisar todas las respuestas públicas del directorio, el perfil y las reseñas | Ninguna lleva datos de la cuenta ni fechas exactas; solo el mes de publicación | e2e directory:250; e2e reviews:75; V-06 | Pasa |
| CP-RNF1-05 | Abrir la cola de revisión y los reportes como administrador | No muestran quién escribió la reseña ni quién la reportó | e2e moderation-queue:64; e2e reports-requests:75 | Pasa |
| CP-RNF1-06 | Publicar con un cargo escrito a mano que no se aprobó | Se muestra como «otro cargo», porque podría identificar a la persona | e2e reviews:194 | Pasa |
| CP-RNF1-07 | Registrar una decisión de moderación | Guarda la huella SHA-256 del texto, nunca el texto; al proveedor se envían solo los dos textos | e2e moderation:71; u evaluate-text:68 | Pasa |
| CP-RNF1-08 | Pedir el panel de indicadores | No lleva datos de la persona y no da conteos por debajo de 3 reseñas | e2e insights:91, :132 | Pasa |

### RNF2 — Transparencia y derechos del titular

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RNF2-01 | Una reseña rechazada por datos de contacto | No es pública y la persona ve el motivo en «Mis reseñas» | e2e reviews:132; u review-use-cases:105 | Pasa |
| CP-RNF2-02 | Editar una reseña publicada y que la nueva versión se rechace o se publique | Si se rechaza, sigue visible la anterior; si se publica, la reemplaza | e2e reviews:147; u review-use-cases:124 | Pasa |
| CP-RNF2-03 | Editar con la última versión en revisión | 409; en «Mis reseñas» no se edita y «Ver» explica por qué | e2e reviews:162; u review-use-cases:135; f my-reviews | Pasa |
| CP-RNF2-04 | Borrar una reseña propia | Se borra después de confirmar; el registro de moderación queda sin vínculo a la reseña | e2e reviews:171; f my-reviews | Pasa |
| CP-RNF2-05 | Editar o borrar la reseña de otra persona | 404 | e2e reviews:185; u review-use-cases:141 | Pasa |
| CP-RNF2-06 | Ver y exportar «Mi cuenta» | Muestra y exporta los datos propios, con sus reseñas y reportes | e2e auth:73; e2e reports-requests:118; f my-account | Pasa |
| CP-RNF2-07 | Eliminar la cuenta con la contraseña | Se elimina con sus reseñas (D9); el token deja de servir; la decisión de moderación queda anónima | e2e auth:82; e2e reviews-schema:101; f my-account | Pasa |
| CP-RNF2-08 | Abrir las páginas de términos, privacidad, «cómo moderamos» y responsabilidad | Muestran el contenido completo; «cómo moderamos» no dice que el modelo nunca decide | f info-pages | Pasa |

### RNF3 — Modularidad y escalabilidad

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RNF3-01 | Reemplazar el clasificador de moderación por otro que cumpla el mismo puerto, sin tocar el módulo de reseñas | Publicar, rechazar y mandar a revisión siguen funcionando | e2e moderation y reviews (reemplazan `TextClassifier` con `overrideProvider`) | Pasa |
| CP-RNF3-02 | Probar los casos de uso de reseñas y moderación sin base de datos ni API externa | Los casos de uso corren con puertos simulados | u review-use-cases; u evaluate-text; u moderation-queue | Pasa |
| CP-RNF3-03 | Agregar un módulo nuevo sin cambiar los existentes | `insights` (3.6) se agregó leyendo la vista `resenas_publicas`, sin cambiar `reviews` | e2e insights (suite completa) | Pasa |

### RNF4 — Seguridad, protección contra el abuso, celular y accesibilidad

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RNF4-01 | Ingresar con los datos correctos; con la contraseña incorrecta o un correo que no existe | Devuelve un token Bearer; si no, 401 en los dos casos | e2e auth:46, :53 | Pasa |
| CP-RNF4-02 | Rutas protegidas sin token o con uno inválido | 401 | e2e auth:61; V-04 | Pasa |
| CP-RNF4-03 | Rutas de administración con una cuenta común | 403 | e2e auth:66; e2e companies:79; e2e moderation:39 | Pasa |
| CP-RNF4-04 | Una cuenta bloqueada | No puede ingresar y su token deja de valer en el momento | e2e auth:92 | Pasa |
| CP-RNF4-05 | Pedir una página protegida sin sesión en el frontend | Lleva a ingresar y después vuelve a la página pedida, solo a rutas internas | f guards; f auth | Pasa |
| CP-RNF4-06 | Seis intentos de ingreso en un minuto desde la misma IP | El sexto responde 429 | e2e throttle:14; e2e throttle-proxy:29 | Pasa |
| CP-RNF4-07 | Cuatro envíos del formulario de empresas en una hora | El cuarto responde 429 | e2e throttle:23 | Pasa |
| CP-RNF4-08 | Personas con distinta IP detrás del proxy; inventar direcciones en `X-Forwarded-For` | No comparten el límite; inventar direcciones no lo evita | e2e throttle-proxy:23, :36 | Pasa |
| CP-RNF4-09 | El registro crea la cuenta pero el ingreso da 429 | Lo dice y lleva a ingresar | f auth | Pasa |
| CP-RNF4-10 | HTTPS, cabeceras de seguridad y CORS en línea | Ver la sección E.5 | V-01 a V-03 | Pasa |
| CP-RNF4-11 | Usar todas las pantallas en un celular de 390 px de ancho | Ninguna se desborda a lo ancho: el ancho del documento es 390 px en las 20 pantallas medidas | V-08; capturas del Anexo F | Pasa |
| CP-RNF4-12 | Usar los formularios con el teclado | Con errores, el foco va al primero; al cancelar una confirmación, vuelve al botón que la abrió | f auth; f my-reviews; f my-account; f criteria-admin | Pasa |

### MN — Reportes y solicitudes de empresas

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-MN-01 | Reportar una reseña sin sesión, dos veces o una propia | Exige sesión; una vez por cuenta; no las propias; la reseña sigue visible | e2e reports-requests:61 | Pasa |
| CP-MN-02 | El administrador ve los reportes | Agrupados por reseña, sin el autor ni quién reportó | e2e reports-requests:75; f reports-admin | Pasa |
| CP-MN-03 | El administrador mantiene la reseña | Cierra los reportes y la reseña sigue publicada | e2e reports-requests:90 | Pasa |
| CP-MN-04 | El administrador retira la reseña | Se oculta; la persona ve el motivo y puede editarla; queda en el registro | e2e reports-requests:99; u reports:70 | Pasa |
| CP-MN-05 | Una persona de una empresa envía el formulario público | Se valida la reseña o la empresa indicada | e2e reports-requests:135 | Pasa |
| CP-MN-06 | El administrador responde la solicitud | Ve la reseña afectada, responde y se borran el nombre y el correo | e2e reports-requests:144; f reports-admin | Pasa |

### ADM — Administración

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-ADM-01 | El administrador ve las empresas pendientes, las aprueba o las rechaza | Aprobar publica la empresa con sus locales; rechazar la deja fuera de lo público; se aprueba una sola vez | e2e companies:85, :95, :103, :110; f companies-admin | Pasa |
| CP-ADM-02 | Aprobar un local de una empresa todavía pendiente | Se rechaza | e2e companies:131 | Pasa |
| CP-ADM-03 | Editar una empresa; eliminar una con y sin locales | Edita nombre y rubro; con locales no se elimina | e2e companies:160, :167 | Pasa |
| CP-ADM-04 | Crear y eliminar cargos | Solo el administrador | e2e catalogs:54; f companies-admin | Pasa |
| CP-ADM-05 | Crear una categoría con ítems | Aparece en la lista pública, en orden; sin ítems activos, no aparece | e2e criteria:50, :67 | Pasa |
| CP-ADM-06 | Repetir un código, un nombre o un texto; cambiar el código | Se rechaza con un mensaje preciso; el código no se cambia | e2e criteria:72, :86; f criteria-admin | Pasa |
| CP-ADM-07 | Editar el texto y el orden; desactivar un ítem | Desactivar lo oculta sin borrarlo; no hay ruta para borrar | e2e criteria:97, :122; f criteria-admin | Pasa |
| CP-ADM-08 | Usar la administración de criterios sin ser administrador | La lista pública no pide sesión; los cambios son solo del administrador | e2e criteria:41 | Pasa |

## E.5. Verificaciones manuales en el sistema en línea

V-01 a V-07 se hicieron el 26/11/2026 contra `https://mbaapohara-api.onrender.com`, solo con consultas de lectura.
V-08 se hizo el mismo día con el frontend local y los datos ficticios del manual (Anexo F).

| ID | Verificación | Resultado obtenido | Resultado |
| --- | --- | --- | --- |
| V-01 | Pedir la API por `http://` | 301 a `https://` | Pasa |
| V-02 | Cabeceras de `GET /criteria` | `Strict-Transport-Security` (un año, con subdominios), `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` | Pasa |
| V-03 | CORS con el origen del frontend y con un origen ajeno | El frontend recibe `Access-Control-Allow-Origin`; el origen ajeno no | Pasa |
| V-04 | `GET /users/me` sin token | 401 | Pasa |
| V-05 | `GET /criteria` | 3 categorías con 23 criterios | Pasa |
| V-06 | `GET /reviews` | La reseña no lleva autor; de la fecha solo da el mes (`mesPublicacion`) | Pasa |
| V-07 | Swagger en `/docs` y el frontend en Vercel | Los dos responden 200 | Pasa |
| V-08 | Ancho de las 20 pantallas del frontend (públicas, del trabajador y de administración) en un celular de 390 px, con datos ficticios en local | El ancho del documento es 390 px en todas: no hay desplazamiento horizontal | Pasa |

## E.6. Matriz de trazabilidad

| Requisito | Casos de uso | Casos de prueba | Pruebas automatizadas | Cobertura |
| --- | --- | --- | --- | --- |
| RF1 | UC8 | CP-RF1-01 a 10 | e2e `reviews`, `reviews-schema`; u `review`, `review-use-cases`; f `publish-review`, `review-form` | Completa |
| RF2 | UC1, UC2, UC11, UA4 a UA7 | CP-RF2-01 a 12 | e2e `companies`, `directory`, `catalogs`; f `directory-filters`, `company-summary`, `propose-place` | Completa |
| RF3 | UC8 | CP-RF3-01 a 05 | e2e `criteria`, `reviews`, `reviews-schema`; u `review`; f `publish-review`, `criteria-progress`, `review-view` | Completa |
| RF4 | UC15, UA1, UA10 | CP-RF4-01 a 13 | e2e `moderation`, `moderation-queue`, `reviews`; u `decision-policy`, `evaluate-text`, `keyword-local-rules`, `moderation-queue`; f `moderation-queue`, `reject-form` | Completa. La calidad del clasificador se mide aparte (OE3, tareas 2.4 y 4.2) |
| RF5 | UC3 | CP-RF5-01 a 05 | e2e `reviews`, `directory`; f `review-filters` | Completa |
| RF6 | UC4 | CP-RF6-01 a 07 | e2e `insights`; f `panel` | Completa |
| RF7 | UC5 | CP-RF7-01 a 03 | f `rights`, `info-pages` | Completa. El contenido resume la ley; no lo revisó un abogado |
| RNF1 | UC6 y transversal | CP-RNF1-01 a 08 | e2e `auth`, `directory`, `reviews`, `moderation`, `moderation-queue`, `reports-requests`, `insights`; u `evaluate-text`; V-06 | Completa |
| RNF2 | UC9, UC10, UC13 | CP-RNF2-01 a 08 | e2e `reviews`, `auth`, `reviews-schema`, `reports-requests`; f `my-reviews`, `my-account`, `info-pages` | Completa |
| RNF3 | — | CP-RNF3-01 a 03 | e2e `moderation`, `reviews`, `insights`; u `review-use-cases`, `evaluate-text`, `moderation-queue` | Evidencia indirecta: el reemplazo del clasificador y los puertos simulados. La escalabilidad de carga no se midió |
| RNF4 | UC7, UC14 y transversal | CP-RNF4-01 a 12 | e2e `auth`, `companies`, `moderation`, `throttle`, `throttle-proxy`; f `auth`, `guards`, `my-reviews`, `my-account`, `criteria-admin`; V-01 a V-04 y V-08 | Completa, salvo el límite en línea desde otra red y la accesibilidad con lector de pantalla |
| MN | UC12, UC14, UA2, UA3, UA11 | CP-MN-01 a 06 | e2e `reports-requests`; u `reports`; f `reports-admin` | Completa |
| ADM | UA8, UA9 | CP-ADM-01 a 08 | e2e `companies`, `catalogs`, `criteria`; f `companies-admin`, `criteria-admin` | Parcial: el bloqueo de cuentas se prueba (CP-RNF4-04); el cambio de rol (UA9), no |

**Resumen.** Los siete requisitos funcionales (RF1 a RF7) tienen todos sus casos aprobados.
Los cuatro no funcionales tienen casos aprobados, con las salvedades de la tabla. Todos los casos de uso del Anexo C
tienen al menos un caso de prueba. UA10 (probar la moderación de un texto) se cubre con
`moderation.e2e-spec.ts`, que usa ese endpoint.

## E.7. Limitaciones

- **RF7:** el contenido de `/derechos` resume los textos de la ley publicados por la BACN (27/11); no lo revisó un
  abogado. El enlace «¿Qué dice la ley?» del asistente se verificó al compilar, sin prueba propia.
- **No hay pruebas de punta a punta en un navegador.** Las del frontend usan la API simulada, y la integración entre
  el frontend y la API se verificó a mano en línea. El manual con capturas (Anexo F, tarea 4.6) recorre los flujos
  principales.
- **Moderación:** las pruebas funcionales usan un clasificador simulado para que el resultado no dependa del modelo
  ni tenga costo. La calidad del modelo real se mide con el conjunto de evaluación (OE5).
- **Cabeceras de seguridad y CORS** no tienen prueba automatizada: se verificaron a mano en línea (V-02 y V-03).
- **Accesibilidad:** se prueba el manejo del foco con el teclado, pero no hubo una revisión con lector de pantalla.
- **Límite de intentos en línea:** el comportamiento detrás del proxy está probado (`throttle-proxy`), pero falta
  confirmarlo en Render desde una red distinta (`despliegue.md`, paso 5).
- **Cambio de rol de una cuenta (UA9):** solo por API y sin prueba automatizada.
- **Sin pruebas de carga ni de usabilidad** (la 4.3 quedó fuera de alcance).

## E.8. Cómo repetir la corrida

```bash
# backend (necesita PostgreSQL y .env.test con una base que termine en _test)
cd mbaapohara-backend
npm test
npm run test:e2e

# frontend
cd ../mbaapohara-frontend
npx ng test --watch=false
```
