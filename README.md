# 🎓 API REST — Gestión de Cursos e Inscripciones

API backend desarrollada con **Node.js**, **Express** y **MongoDB**, con autenticación segura mediante **JWT** y control de acceso basado en roles.

---

## 📋 Requisitos previos

- Node.js v18+
- npm v9+
- MongoDB (local o Atlas)

---

## 🚀 Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/gestion-cursos-api.git
cd gestion-cursos-api

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# 4. Iniciar en modo desarrollo
npm run dev

# 5. Iniciar en producción
npm start
```

---

## ⚙️ Variables de entorno (`.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `MONGODB_URI` | URI de conexión a MongoDB | `mongodb://localhost:27017/gestion_cursos` |
| `JWT_SECRET` | Clave secreta para firmar tokens | `mi_clave_secreta_segura` |
| `JWT_EXPIRES_IN` | Duración del token JWT | `24h` |
| `NODE_ENV` | Entorno de ejecución | `development` |

---

## 📁 Estructura del proyecto

```
gestion-cursos/
├── src/
│   ├── config/
│   │   └── db.js                    # Conexión a MongoDB
│   ├── models/
│   │   ├── user.model.js            # Modelo Usuario
│   │   ├── course.model.js          # Modelo Curso
│   │   └── enrollment.model.js      # Modelo Inscripción
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── course.controller.js
│   │   └── enrollment.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── course.routes.js
│   │   └── enrollment.routes.js
│   ├── middlewares/
│   │   ├── auth.middleware.js       # Verificación JWT
│   │   └── role.middleware.js       # Control por roles
│   ├── services/
│   │   └── auth.service.js          # Generación de tokens
│   ├── utils/
│   │   └── response.js              # Respuestas consistentes
│   └── app.js                       # Punto de entrada
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🔐 Autenticación

La API usa **JWT (JSON Web Token)**. Una vez autenticado, incluye el token en cada petición:

```
Authorization: Bearer <tu_token>
```

### Roles disponibles

| Rol | Permisos |
|---|---|
| `admin` | Gestión completa de usuarios, cursos e inscripciones |
| `docente` | Visualizar cursos asignados |
| `estudiante` | Consultar cursos, registrar y ver sus inscripciones |

---

## 📡 Endpoints

### 🔑 Auth — `/api/auth`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/api/auth/register` | Registrar nuevo usuario | Público |
| POST | `/api/auth/login` | Iniciar sesión (retorna JWT) | Público |
| GET | `/api/auth/me` | Obtener perfil propio | Autenticado |

#### Ejemplo — Registro
```json
POST /api/auth/register
{
  "name": "Ana García",
  "email": "ana@ejemplo.com",
  "password": "123456",
  "role": "estudiante"
}
```

#### Ejemplo — Login
```json
POST /api/auth/login
{
  "email": "ana@ejemplo.com",
  "password": "123456"
}
```

---

### 👤 Usuarios — `/api/users`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/users` | Listar todos los usuarios | admin |
| GET | `/api/users/:id` | Obtener usuario por ID | admin / propio |
| PUT | `/api/users/:id` | Actualizar usuario | admin |
| DELETE | `/api/users/:id` | Desactivar usuario (soft delete) | admin |

---

### 📚 Cursos — `/api/courses`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/courses` | Listar todos los cursos | Autenticado |
| GET | `/api/courses/:id` | Obtener curso por ID | Autenticado |
| POST | `/api/courses` | Crear nuevo curso | admin |
| PUT | `/api/courses/:id` | Actualizar curso | admin |
| DELETE | `/api/courses/:id` | Eliminar curso (soft delete) | admin |

#### Ejemplo — Crear curso
```json
POST /api/courses
{
  "title": "Desarrollo Web II",
  "description": "Backend con Node.js, Express y MongoDB",
  "credits": 4,
  "capacity": 30,
  "teacher": "665f1a2b3c4d5e6f7a8b9c0d"
}
```

---

### 📝 Inscripciones — `/api/enrollments`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/api/enrollments` | Listar inscripciones | admin (todas) / estudiante (propias) |
| GET | `/api/enrollments/:id` | Obtener inscripción por ID | admin / propio |
| POST | `/api/enrollments` | Inscribirse en un curso | estudiante |
| PATCH | `/api/enrollments/:id/status` | Cambiar estado de inscripción | admin |

#### Ejemplo — Inscribirse
```json
POST /api/enrollments
{
  "courseId": "665f1a2b3c4d5e6f7a8b9c0e"
}
```

---

## 📊 Formato de respuesta

Todas las respuestas siguen esta estructura:

```json
{
  "success": true | false,
  "message": "Descripción del resultado",
  "data": { ... }
}
```

---

## 🛠️ Tecnologías utilizadas

- **Node.js** — Entorno de ejecución
- **Express** — Framework web
- **MongoDB** + **Mongoose** — Base de datos y ODM
- **JWT** — Autenticación por token
- **bcryptjs** — Hasheo de contraseñas
- **express-validator** — Validación de entradas
- **cors** — Control de acceso HTTP
- **dotenv** — Variables de entorno

---

## 👥 Integrantes del grupo

| Integrante | Rol / Aporte |
|---|---|
| Integrante 1 | Modelos y configuración de MongoDB |
| Integrante 2 | Autenticación JWT y middlewares |
| Integrante 3 | Controladores y rutas de cursos |
| Integrante 4 | Controladores de inscripciones y README |
