# Registro de errores corregidos

| N | Archivo | Problema encontrado | Como lo detectaron | Solucion aplicada |
|---|---------|---------------------|--------------------|-------------------|
| 1 | `src/app.js` | No se registraba `express.json()`, por lo que `req.body` era `undefined` en registro y login. | POST de registro con JSON devolvía un error al desestructurar el cuerpo. | Se agregó `app.use(express.json())` antes de montar las rutas. |
| 2 | `src/app.js` | Las rutas de autenticación estaban montadas en `/api/loginn`, una URL con error tipográfico. | La ruta esperada `/api/auth/register` respondía 404. | Se montó `authRoutes` en `/api/auth`. |
| 3 | `src/app.js` | Las rutas administrativas se montaban bajo `/api/users`, mezclándolas con las de usuario. | Inspección del montaje de routers y prueba de URL. | Se montaron en `/api/admin`. |
| 4 | `src/utils/token.js` | El módulo usaba `module.export`, por lo que `signToken` no se exportaba y el servidor fallaba al cargar el controlador. | Ejecución del servidor: `signToken is not a function`. | Se corrigió a `module.exports`. |
| 5 | `src/utils/token.js` | Se firmaba con `JWT_SECRETT` y el token no incluía el id del usuario; además vencía en dos segundos. | Comparación con `.env` y prueba de perfil autenticado. | Se usa `JWT_SECRET`, se incluyen `id` y `role`, y el vencimiento es configurable (`JWT_EXPIRES_IN`, una hora por defecto). |
| 6 | `src/middleware/authMiddleware.js` | Se usaba `jwt.decode`, que no verifica firma ni vencimiento; además permitía continuar sin token o con token decodificado. | Prueba manual con solicitud sin token y revisión del flujo condicional. | Se exige token, se usa `jwt.verify` y se devuelven 401 para token ausente, inválido o vencido. |
| 7 | `src/controllers/authController.js` | Las respuestas de validación y credenciales inválidas no detenían la función. | Pruebas de datos incompletos/usuario inexistente producían ejecuciones posteriores y errores. | Se agregaron `return` y códigos 400/401 apropiados. |
| 8 | `src/controllers/authController.js` | El login llamaba `bcrypt.compare` con contraseña y hash invertidos. | Prueba de login con credenciales válidas no autenticaba. | Se corrigió a `bcrypt.compare(password, user.password)`. |
| 9 | `src/controllers/authController.js` | Un email ya registrado respondía 200 y las respuestas exponían hashes de contraseña. | Prueba de registro duplicado e inspección de JSON. | Se responde 409 para duplicados y se devuelven solo datos públicos del usuario. |
| 10 | `src/routes/userRoutes.js` | En `GET /me` el controlador se ejecutaba antes del middleware, y `/orders` no tenía protección. | Solicitud sin token a ambas rutas. | Se colocó `authMiddleware` antes del controlador y se protegió `/orders`. |
| 11 | `src/controllers/userController.js` | `PUT /me` aceptaba un `userId` del cuerpo, permitiendo modificar otro perfil. | Revisión del origen del id y prueba manual. | La actualización toma exclusivamente `req.user.id` del JWT. |
| 12 | `src/routes/adminRoutes.js` y `src/controllers/adminController.js` | El listado de usuarios era público y devolvía hashes de contraseña. | GET a la ruta administrativa sin autenticación e inspección de respuesta. | Se exige JWT con rol `admin` (403 para otros roles) y se eliminan las contraseñas del JSON. |
| 13 | `src/middleware/errorHandler.js` | Podía intentar enviar una segunda respuesta si un error ocurría luego de haber respondido y siempre respondía 500, incluso para errores con estado conocido. | Revisión del flujo de errores de Express. | Se delega con `next(err)` cuando `res.headersSent` ya es verdadero y se conserva `err.status` cuando existe. |

## Validación realizada

Se inició el servidor y se verificaron las siguientes solicitudes con un cliente HTTP:

- `GET /` → 200.
- `POST /api/auth/register` → 201 y JWT válido.
- `POST /api/auth/login` → 200 con credenciales válidas.
- `GET /api/users/me` y `GET /api/users/orders` con `Authorization: Bearer <token>` → 200.
- `GET /api/users/me` sin token → 401.
- `GET /api/admin/all` con token de rol `user` → 403.
- `GET /api/admin/all` con token de rol `admin` → 200.
- Archivos de `src` verificados con `node --check`.
