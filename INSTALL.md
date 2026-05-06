# Guía de Instalación - Dosis Personal

## Requisitos Previos

1. **Node.js** (v18 o superior): https://nodejs.org/
2. **MySQL** (v8 o superior): https://dev.mysql.com/downloads/

## Instalación Paso a Paso

### Paso 1: Verificar Node.js
```bash
node --version
npm --version
```

### Paso 2: Instalar MySQL

**Windows:**
1. Descargar MySQL Installer desde: https://dev.mysql.com/downloads/installer/
2. Ejecutar el instalador y seguir las instrucciones
3. Recordar la contraseña del usuario `root`

**O usar XAMPP (recomendado para desarrollo):**
1. Descargar XAMPP: https://www.apachefriends.org/
2. Instalar y ejecutar el panel de control
3. Iniciar el servicio MySQL

### Paso 3: Crear la Base de Datos

Abrir MySQL (línea de comandos o phpMyAdmin) y ejecutar:

```sql
CREATE DATABASE IF NOT EXISTS dosis_personal 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE dosis_personal;

-- Ejecutar el contenido del archivo: backend/prisma/schema.sql
-- O copiar y pegar el contenido directamente
```

### Paso 4: Configurar el Backend

```bash
cd backend
npm install
```

Crear archivo `.env` en la carpeta `backend`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password_de_mysql
DB_NAME=dosis_personal
DB_PORT=3306
PORT=3001
JWT_SECRET=dosis_personal_secret_key_2026
FRONTEND_URL=http://localhost:3000
```

### Paso 5: Ejecutar las Migraciones

```bash
cd backend
npm run migrate
```

### Paso 6: Poblar la Base de Datos (Opcional)

```bash
cd backend
npm run seed
```

Esto creará usuarios de prueba:
- Admin: cédula `12345678`
- Operador 1: cédula `87654321`
- Operador 2: cédula `11223344`
- Cliente: cédula `99887766`

### Paso 7: Configurar el Frontend

```bash
cd frontend
npm install
```

Crear archivo `.env` en la carpeta `frontend`:
```
REACT_APP_API_URL=http://localhost:3001
```

### Paso 8: Ejecutar la Aplicación

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```
El servidor estará en: http://localhost:3001

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```
La aplicación estará en: http://localhost:3000

## Solución de Problemas

### Error: "Access denied for user 'root'@'localhost'"
- Verificar que MySQL esté ejecutándose
- Verificar usuario y contraseña en el archivo `.env`
- Si usas XAMPP, la contraseña suele estar vacía

### Error: "Unknown database 'dosis_personal'"
- Crear la base de datos manualmente en MySQL
- Verificar el nombre en el archivo `.env`

### Error: "Port 3001 already in use"
- Cambiar el puerto en el archivo `.env` del backend
- Actualizar `FRONTEND_URL` si es necesario

## Estructura de la Base de Datos

La aplicación crea las siguientes tablas:
- `users` - Usuarios (clientes, operadores, administradores)
- `medications` - Medicamentos disponibles
- `orders` - Pedidos de medicamentos
- `order_items` - Detalles de cada pedido
- `notifications` - Sistema de notificaciones
- `order_status_history` - Historial de cambios de estado

## Uso de la Aplicación

1. **Registrarse** con cédula, nombre, teléfono y dirección
2. **Iniciar sesión** usando solo la cédula
3. **Crear pedidos** seleccionando medicamentos
4. **Administradores** pueden asignar operadores a los pedidos
5. **Operadores** ven los pedidos asignados y actualizan el estado
6. **Notificaciones** en tiempo real para todos los usuarios
