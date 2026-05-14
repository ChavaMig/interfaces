# PelisApp

Catalogo de peliculas con autenticacion JWT, dashboards por rol y testing automatizado.

## Proposito

Aplicacion web para explorar un catalogo de peliculas. Permite registrarse, iniciar sesion, y acceder a diferentes dashboards segun el rol del usuario (admin, editor, user).

## Funcionalidades implementadas

### 1. Autenticacion y autorizacion (JWT)
- Registro e inicio de sesion con JWT contra la API local (`/auth/login` y `/auth/register`).
- Persistencia de sesion en `localStorage` (`auth_token`).
- Proteccion de rutas con `RequireAuth` y control de acceso por rol con `RequireRole`.
- 3 roles: `admin`, `editor`, `user`.
- Redireccion automatica a `/login` si no hay token.
- Redireccion a `/me` si el rol no tiene acceso a la ruta.

### 2. Estado global con Context API
- `AuthContext` y `AuthProvider` en `src/auth/AuthContext.tsx` mantienen `token`, `user` y `loadingSession` con `useState`.
- Los handlers `login`, `register` y `logout` se exponen por contexto y se consumen con el hook `useAuth()`.
- Estado local de UI (filtros, paginacion, formularios) en cada componente con `useState`.
- Sin dependencias externas: solo Context API y hooks nativos de React.

### 3. Integracion de datos y servicios
- `authApi.ts`: funciones `loginRequest`, `registerRequest`, `meRequest`, `saveToken`, `getToken`, `clearToken` contra la API local con JWT.
- `moviesService.ts`: funciones `getPopularMovies`, `getMovieById`, `getGenres`, `getPosterUrl` contra la API publica de TMDB.
- Los componentes NO hacen `fetch` directo: siempre van a traves de los servicios.
- Gestion de estados de carga, error y datos vacios en cada vista.

### 4. Dashboard funcional
- **Admin** (`/admin`): tabla con peliculas, filtro por genero, busqueda por texto, ordenacion A-Z/Z-A, tarjetas resumen (total peliculas, generos, rating medio), paginacion y gestion visual de usuarios por rol desde la API local.
- **Editor** (`/editor`): listado de peliculas con tarjetas, filtros, paginacion, ordenacion por titulo/puntuacion y revision editorial simulada con estados (`pendiente`, `revisada`, `destacada`) y notas guardadas por editor.
- **User** (`/dashboard`): catalogo con filtros, busqueda, paginacion y watchlist de peliculas favoritas guardada por usuario.
- **Detalle** (`/movies/:id`): vista detallada con poster, generos, sinopsis, etc.

### 5. Testing automatizado
- **MovieCard.test.tsx**: verifica que muestra titulo, anio, rating, descripcion y poster.
- **Navigation.test.tsx**: verifica que muestra Login/Registro sin token, y que el boton Logout llama a la funcion logout del contexto.
- **moviesService.test.ts**: verifica que los servicios llaman a TMDB correctamente, devuelven datos y propagan errores.

## Decisiones tecnicas

- **React 19 + TypeScript + Vite**: stack moderno y rapido.
- **json-server con JWT** (`api/`): backend sencillo que simula una API REST con autenticacion y un endpoint admin (`/admin/users`) para consultar usuarios sin exponer contrasenas.
- **TMDB** como fuente de datos del catalogo de peliculas (servicio externo).
- **Estado de sesion en `AuthContext`**: se evita el prop drilling y se centraliza la sesion en un Provider que envuelve la app. Los componentes acceden con `useAuth()`.
- **Sin reducer**: para 3 campos relacionados y transiciones simples, `useState` es suficiente. El enunciado contempla el reducer "cuando sea necesario" y este caso no lo justifica.
- **Servicios centralizados**: toda la logica de fetch esta en `services/` y `auth/`, nunca en componentes directamente.
- **Persistencia local por usuario**: favoritos del usuario y estados/notas editoriales se guardan en `localStorage` con claves ligadas al usuario autenticado, porque son preferencias o acciones simuladas sin base de datos real.
- **Tests con Vitest + Testing Library**: framework de testing integrado con Vite.

## Instalacion y ejecucion

### Backend (API)
```bash
cd api
npm install
npm start
```
La API se levanta en `http://localhost:8000`.

### Frontend
```bash
npm install
npm run dev
```
La app se levanta en `http://localhost:5173`.

### Tests
```bash
npm run test:run    # Ejecutar todos los tests una vez
npm run test        # Modo watch
```

## Usuarios de prueba

| Email | Password | Rol |
|---|---|---|
| admin@pelis.com | admin123 | admin |
| editor@pelis.com | editor123 | editor |
| user@pelis.com | user123 | user |

## Estructura del proyecto

```
pelis-app/
|-- api/                        Backend con JWT (json-server)
|   |-- server.js
|   |-- database.json
|   |-- users.json
|   `-- package.json
|-- src/
|   |-- auth/                   Capa de autenticacion
|   |   |-- AuthContext.tsx     Provider + useAuth (estado global)
|   |   |-- authApi.ts          Servicio contra API local
|   |   |-- RequireAuth.tsx     Guard de autenticacion
|   |   `-- RequireRole.tsx     Guard de autorizacion por rol
|   |-- services/               Servicios centralizados (TMDB)
|   |-- components/             Componentes reutilizables
|   |-- pages/                  Paginas de la aplicacion
|   |-- types/                  Tipos TypeScript
|   |-- App.tsx                 Rutas (envuelto en AuthProvider)
|   |-- main.tsx
|   `-- setupTests.ts
|-- package.json
|-- vite.config.ts
`-- README.md
```
