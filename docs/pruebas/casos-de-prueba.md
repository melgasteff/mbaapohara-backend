# Anexo E — Casos de prueba funcionales y matriz de trazabilidad (tarea 4.1)

Corte: **26/11/2026**. Este documento reúne los casos de prueba funcionales de Mbaapohara por requisito, la matriz que
une cada requisito con sus casos de uso (Anexo C) y sus pruebas, y el resultado de la corrida del 26/11.

## E.1. Alcance y método

- **Qué se prueba.** Cada requisito funcional (RF) y no funcional (RNF) que el sistema implementa, más las reglas de
  anonimato y seguridad del proyecto, el marco normativo (reportes y solicitudes de empresas) y la administración.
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
- **Requisitos.** Se nombran con la descripción que tienen en `PLAN.md` (sección 1.1) y en los casos de uso.
  `[PENDIENTE: alinear la redacción con la lista de requisitos del documento del PFG]`.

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
| Frontend | `npx ng test --watch=false` | 46 | 236 | 236 pasan, 0 fallan |
| **Total** | | **69** | **439** | **439 pasan** |

## E.3. Requisitos considerados

| ID | Requisito | Casos de uso (Anexo C) |
| --- | --- | --- |
| RF1 y RF3 | Publicar una reseña anónima estructurada: relación laboral, calificación por criterios y texto | UC8 |
| RF2 | Directorio de empresas y locales: buscar, ver el perfil y proponer una empresa, un local o un cargo | UC1, UC2, UC11, UA4 a UA7 |
| RF4 | Moderación automática antes de publicar y revisión humana de los casos dudosos | UC15, UA1, UA10 |
| RF5 | Búsqueda y filtros por cargo, ciudad, tipo de contrato, modalidad y situación | UC3 |
| RF6 | Panel de indicadores por empresa, rubro y lugar | UC4 |
| RF7 | Información sobre derechos laborales vinculada a cada criterio | UC5 (pendiente, 3.7) |
| RNF1 | Registro e inicio de sesión con datos mínimos y consentimiento | UC6, UC7 |
| RNF2 | Transparencia: estado y motivo en «Mis reseñas», editar y borrar; páginas de términos, privacidad y «cómo moderamos»; ver, exportar y eliminar la cuenta | UC9, UC10, UC13 |
| RNF4 | Límite de intentos contra el abuso | UC7, UC14 |
| MN | Marco normativo: reportar una reseña y pedir su revisión como empresa (rectificación, Constitución art. 28) | UC12, UC14, UA2, UA3, UA11 |
| SEG | Reglas de anonimato y seguridad del proyecto: sin autor en lo público, sin datos personales en los registros, rutas protegidas por defecto, roles | Transversal |
| ADM | Administración de criterios y cuentas | UA8, UA9 |

## E.4. Casos de prueba

### RF1 y RF3 — Publicar una reseña

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RF1-01 | Sin sesión, enviar una reseña; leer el listado sin sesión | Publicar responde 401; leer es público | e2e reviews:70 | Pasa |
| CP-RF1-02 | Con sesión, publicar una reseña válida sobre un local aprobado | Queda publicada y aparece en el listado público, sin autor ni fechas exactas | e2e reviews:75; u review-use-cases:98 | Pasa |
| CP-RF1-03 | Publicar una segunda reseña sobre el mismo local; luego sobre otro local | La segunda en el mismo local responde 409; en otro local se acepta | e2e reviews:99; u review-use-cases:119 | Pasa |
| CP-RF1-04 | Enviar una reseña con criterios faltantes, calificación fuera de rango o textos cortos | 400 con un mensaje por cada problema | e2e reviews:107; u review:17, :29, :39 | Pasa |
| CP-RF1-05 | Textos «Lo bueno» y «A mejorar» con menos de 50 o más de 1.000 caracteres (sin contar espacios de los extremos) | La base los rechaza (`CHECK`) | e2e reviews-schema:74 | Pasa |
| CP-RF1-06 | Calificación fuera de 1 a 5; año con situación actual | La base rechaza; con situación actual se ignora el año | e2e reviews-schema:81; e2e reviews:125 | Pasa |
| CP-RF1-07 | Responder un criterio con un valor distinto de Sí, En parte, No o No sé | Se rechaza (R2) | e2e reviews-schema:96 | Pasa |
| CP-RF1-08 | Publicar con un cargo que no está en la lista | El cargo queda pendiente y la reseña lo muestra como «otro cargo» | e2e reviews:194; f review-form | Pasa |
| CP-RF1-09 | Publicar en un local no aprobado o con contenido inválido | No se guarda nada | u review-use-cases:112 | Pasa |
| CP-RF1-10 | En el asistente, enviar con datos faltantes; salir y volver | Dice qué falta sin deshabilitar el botón; retoma el borrador donde quedó | f publish-review | Pasa |
| CP-RF1-11 | Guardar una reseña con su versión y sus respuestas | Se guardan juntas y la versión publicada pertenece a la misma reseña | e2e reviews-schema:55, :89 | Pasa |

### RF2 — Directorio de empresas y locales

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
| CP-RF7-01 | Consultar el derecho laboral vinculado a un criterio | Muestra el contenido y el artículo de ley del criterio | — | `[PENDIENTE: 3.7, espera R10]` |

### RNF1 — Registro e ingreso con datos mínimos

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RNF1-01 | Crear una cuenta con correo, contraseña y la aceptación de los términos | Se crea con datos mínimos y la respuesta no lleva la contraseña | e2e auth:16 | Pasa |
| CP-RNF1-02 | Registrarse con el correo con espacios y mayúsculas | El correo se normaliza | e2e auth:24 | Pasa |
| CP-RNF1-03 | Registrarse sin aceptar los términos; con una contraseña débil; con campos extra | 400 en cada caso | e2e auth:30, :33, :36; f auth | Pasa |
| CP-RNF1-04 | Registrar dos veces el mismo correo | El segundo se rechaza | e2e auth:39 | Pasa |
| CP-RNF1-05 | Ingresar con los datos correctos; con la contraseña incorrecta o un correo que no existe | Devuelve un token Bearer; si no, 401 en los dos casos | e2e auth:46, :53 | Pasa |
| CP-RNF1-06 | Pedir una página protegida sin sesión | Lleva a ingresar y después vuelve a la página pedida | f guards; f auth | Pasa |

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

### RNF4 — Límite de intentos

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-RNF4-01 | Seis intentos de ingreso en un minuto desde la misma IP | El sexto responde 429 | e2e throttle:14; e2e throttle-proxy:29 | Pasa |
| CP-RNF4-02 | Cuatro envíos del formulario de empresas en una hora | El cuarto responde 429 | e2e throttle:23 | Pasa |
| CP-RNF4-03 | Personas con distinta IP detrás del proxy | No comparten el límite | e2e throttle-proxy:23 | Pasa |
| CP-RNF4-04 | Inventar direcciones en `X-Forwarded-For` | No evita el límite | e2e throttle-proxy:36 | Pasa |
| CP-RNF4-05 | El registro crea la cuenta pero el ingreso da 429 | Lo dice y lleva a ingresar | f auth | Pasa |

### MN — Reportes y solicitudes de empresas

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-MN-01 | Reportar una reseña sin sesión, dos veces o una propia | Exige sesión; una vez por cuenta; no las propias; la reseña sigue visible | e2e reports-requests:61 | Pasa |
| CP-MN-02 | El administrador ve los reportes | Agrupados por reseña, sin el autor ni quién reportó | e2e reports-requests:75; f reports-admin | Pasa |
| CP-MN-03 | El administrador mantiene la reseña | Cierra los reportes y la reseña sigue publicada | e2e reports-requests:90 | Pasa |
| CP-MN-04 | El administrador retira la reseña | Se oculta; la persona ve el motivo y puede editarla; queda en el registro | e2e reports-requests:99; u reports:70 | Pasa |
| CP-MN-05 | Una persona de una empresa envía el formulario público | Se valida la reseña o la empresa indicada | e2e reports-requests:135 | Pasa |
| CP-MN-06 | El administrador responde la solicitud | Ve la reseña afectada, responde y se borran el nombre y el correo | e2e reports-requests:144; f reports-admin | Pasa |

### SEG — Anonimato y seguridad

| ID | Escenario | Resultado esperado | Prueba | Resultado |
| --- | --- | --- | --- | --- |
| CP-SEG-01 | Revisar todas las respuestas públicas del directorio, el perfil y las reseñas | Ninguna lleva datos de la cuenta ni fechas exactas; solo el mes de publicación | e2e directory:250; e2e reviews:75 | Pasa |
| CP-SEG-02 | Rutas protegidas sin token o con uno inválido | 401 | e2e auth:61 | Pasa |
| CP-SEG-03 | Rutas de administración con una cuenta común | 403 | e2e auth:66; e2e companies:79; e2e moderation:39 | Pasa |
| CP-SEG-04 | Una cuenta bloqueada | No puede ingresar y su token deja de valer en el momento | e2e auth:92 | Pasa |
| CP-SEG-05 | El registro de moderación | Guarda la huella del texto, nunca el texto | e2e moderation:71 | Pasa |
| CP-SEG-06 | Cabeceras de seguridad, HTTPS y CORS en línea | Ver la sección E.5 | V-01 a V-04 | Pasa |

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

Se hicieron el 26/11/2026 contra `https://mbaapohara-api.onrender.com`, solo con consultas de lectura.

| ID | Verificación | Resultado obtenido | Resultado |
| --- | --- | --- | --- |
| V-01 | Pedir la API por `http://` | 301 a `https://` | Pasa |
| V-02 | Cabeceras de `GET /criteria` | `Strict-Transport-Security` (un año, con subdominios), `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN` | Pasa |
| V-03 | CORS con el origen del frontend y con un origen ajeno | El frontend recibe `Access-Control-Allow-Origin`; el origen ajeno no | Pasa |
| V-04 | `GET /users/me` sin token | 401 | Pasa |
| V-05 | `GET /criteria` | 3 categorías con 23 criterios | Pasa |
| V-06 | `GET /reviews` | La reseña no lleva autor; de la fecha solo da el mes (`mesPublicacion`) | Pasa |
| V-07 | Swagger en `/docs` y el frontend en Vercel | Los dos responden 200 | Pasa |

## E.6. Matriz de trazabilidad

| Requisito | Casos de uso | Casos de prueba | Pruebas automatizadas | Cobertura |
| --- | --- | --- | --- | --- |
| RF1 y RF3 | UC8 | CP-RF1-01 a 11 | e2e `reviews`, `reviews-schema`; u `review`, `review-use-cases`; f `publish-review`, `review-form` | Completa |
| RF2 | UC1, UC2, UC11, UA4 a UA7 | CP-RF2-01 a 11 | e2e `companies`, `directory`, `catalogs`; f `directory-filters`, `company-summary` | Completa |
| RF4 | UC15, UA1, UA10 | CP-RF4-01 a 13 | e2e `moderation`, `moderation-queue`, `reviews`; u `decision-policy`, `evaluate-text`, `keyword-local-rules`, `moderation-queue`; f `moderation-queue`, `reject-form` | Completa. La calidad del clasificador se mide aparte (OE5, tareas 2.4 y 4.2) |
| RF5 | UC3 | CP-RF5-01 a 05 | e2e `reviews`, `directory`; f `review-filters` | Completa |
| RF6 | UC4 | CP-RF6-01 a 07 | e2e `insights`; f `panel` | Completa |
| RF7 | UC5 | CP-RF7-01 | — | `[PENDIENTE: 3.7]` |
| RNF1 | UC6, UC7 | CP-RNF1-01 a 06 | e2e `auth`; f `auth`, `guards` | Completa |
| RNF2 | UC9, UC10, UC13 | CP-RNF2-01 a 08 | e2e `reviews`, `auth`, `reviews-schema`, `reports-requests`; f `my-reviews`, `my-account`, `info-pages` | Completa |
| RNF4 | UC7, UC14 | CP-RNF4-01 a 05 | e2e `throttle`, `throttle-proxy`; f `auth` | Completa en el entorno de prueba. En línea falta confirmarlo desde una red distinta |
| MN | UC12, UC14, UA2, UA3, UA11 | CP-MN-01 a 06 | e2e `reports-requests`; u `reports`; f `reports-admin` | Completa |
| SEG | Transversal | CP-SEG-01 a 06 | e2e `auth`, `directory`, `moderation`, `companies`; V-01 a V-06 | Completa; cabeceras y CORS, solo a mano |
| ADM | UA8, UA9 | CP-ADM-01 a 08 | e2e `companies`, `catalogs`, `criteria`; f `companies-admin`, `criteria-admin` | Parcial: el bloqueo de cuentas se prueba (CP-SEG-04); el cambio de rol (UA9), no |

**Casos de uso sin caso de prueba propio:** UA10 (probar la moderación de un texto y ver el gasto) se cubre con las
pruebas de `moderation.e2e-spec.ts`, que usan ese mismo endpoint. Todos los demás casos de uso del Anexo C tienen al
menos un caso de prueba, salvo UC5 (pendiente).

## E.7. Limitaciones

- **RF7** no tiene casos porque la funcionalidad no existe todavía (tarea 3.7).
- **No hay pruebas de punta a punta en un navegador.** Las del frontend usan la API simulada, y la integración entre
  el frontend y la API se verificó a mano en línea. El manual con capturas (Anexo F, tarea 4.6) recorre los flujos
  principales.
- **Moderación:** las pruebas funcionales usan un clasificador simulado para que el resultado no dependa del modelo
  ni tenga costo. La calidad del modelo real se mide con el conjunto de evaluación (OE5).
- **Cabeceras de seguridad y CORS** no tienen prueba automatizada: se verificaron a mano en línea (V-02 y V-03).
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
