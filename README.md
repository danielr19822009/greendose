# Dosis Personal - Sistema de Entrega de Medicamentos

Aplicación web para la solicitud de domicilio para proporcionar dosis personal. Sistema completo con arquitectura MVC y API REST.

## Características

- **Roles de usuario**: Cliente, Operador (Domiciliario), Administrador
- **Autenticación**: Mediante cédula (sin contraseña)
- **Gestión de pedidos**: Crear, actualizar, asignar, seguimiento
- **Sistema de notificaciones**: Para clientes, administradores y operadores
- **Base de datos**: MySQL con esquemas completos
- **API REST**: Backend con Node.js/Express usando arquitectura MVC
- **Frontend**: React con enrutamiento y componentes reutilizables

## Requisitos

- Node.js (v18 o superior)
- MySQL (v8 o superior)
- npm o yarn

## Instalación

### 1. Clonar el repositorio
```bash
cd dosispersonal
```

### 2. Configurar Base de Datos MySQL

Crear la base de datos y ejecutar el esquema:

```sql
CREATE DATABASE dosis_personal;
USE dosis_personal;
-- Ejecutar el archivo backend/prisma/schema.sql
```

O con el comando de migración:
```bash
cd backend
npm run migrate
```

### 3. Configurar Backend

```bash
cd backend
npm install
```

Crear archivo `.env` basado en `.env.example`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=dosis_personal
DB_PORT=3306
PORT=3001
JWT_SECRET=dosis_personal_secret_key_2026
FRONTEND_URL=http://localhost:3000
```

### 4. Configurar Frontend

```bash
cd ../frontend
npm install
```

Crear archivo `.env`:
```
REACT_APP_API_URL=http://localhost:3001
```

## Ejecución

### Backend (Terminal 1)
```bash
cd backend
npm run dev
```
Servidor corriendo en http://localhost:3001

### Frontend (Terminal 2)
```bash
cd frontend
npm start
```
Aplicación disponible en http://localhost:3000

## Estructura del Proyecto

```
dosispersonal/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración de base de datos
│   │   ├── controllers/    # Controladores de la API
│   │   ├── models/         # Modelos de datos
│   │   ├── routes/         # Rutas de la API
│   │   ├── middleware/     # Middleware (auth, etc.)
│   │   └── index.js        # Punto de entrada del servidor
│   ├── prisma/             # Esquemas de base de datos
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── pages/          # Páginas de la aplicación
│   │   ├── services/       # Servicios (API calls)
│   │   ├── context/        # Contexto de React
│   │   └── App.js          # Componente principal
│   └── package.json
└── README.md
```

## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión con cédula
- `POST /api/auth/register` - Registrar usuario
- `GET /api/auth/profile` - Obtener perfil (requiere auth)

### Pedidos
- `POST /api/orders` - Crear pedido (cliente)
- `GET /api/orders/my-orders` - Mis pedidos (cliente)
- `GET /api/orders/operator-orders` - Pedidos asignados (operador)
- `GET /api/orders/all` - Todos los pedidos (admin)
- `GET /api/orders/:id` - Detalle de pedido
- `PUT /api/orders/:id/status` - Actualizar estado (operador/admin)
- `PUT /api/orders/:id/assign` - Asignar operador (admin)

### Notificaciones
- `GET /api/notifications` - Mis notificaciones
- `GET /api/notifications/unread-count` - Conteo no leídas
- `PUT /api/notifications/:id/read` - Marcar leída
- `PUT /api/notifications/read-all` - Marcar todas leídas

### Usuarios (Admin)
- `GET /api/users` - Listar usuarios
- `GET /api/users/:id` - Detalle usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario

### Medicamentos
- `GET /api/medications` - Listar medicamentos
- `POST /api/medications` - Crear medicamento (admin)
- `PUT /api/medications/:id` - Actualizar medicamento (admin)

## Flujo de Uso

1. **Cliente**: Se registra con cédula, dirección y teléfono → Crea pedido de medicamentos → Ve estado de sus pedidos → Recibe notificaciones

2. **Administrador**: Ve todos los pedidos → Asigna operadores → Gestiona usuarios y medicamentos → Recibe notificaciones de nuevos pedidos

3. **Operador (Domiciliario)**: Ve pedidos asignados → Actualiza estado (en progreso → entregado) → Contacta clientes → Recibe notificaciones de nuevos pedidos asignados

## Tecnologías Utilizadas

**Backend:**
- Node.js
- Express.js
- MySQL2
- JWT (JSON Web Tokens)
- Socket.io (notificaciones en tiempo real)
- Express Validator

**Frontend:**
- React
- React Router DOM
- Axios
- Socket.io-client

## Notas

- El sistema de autenticación usa cédula sin contraseña por simplicidad
- Las notificaciones se envían en tiempo real mediante WebSockets
- El sistema incluye manejo de roles y permisos
- Base de datos relacional con claves foráneas y auditoría de cambios de estado
