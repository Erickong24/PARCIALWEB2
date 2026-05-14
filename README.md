# SportReserve - Plataforma de Reservas Deportivas

![SportReserve Hero](https://images.unsplash.com/photo-1518605368461-1ee7a177d344?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80)

SportReserve es un prototipo frontend completo, moderno y responsivo para un sistema de reservas de canchas deportivas. Diseñado como un proyecto universitario de alto nivel, la aplicación simula un flujo completo para diferentes tipos de usuarios, ofreciendo una experiencia tipo dashboard fluida.

> **Nota:** Este es un prototipo navegable enfocado en UI/UX. No cuenta con conexión a un backend real ni base de datos. Todos los datos están simulados mediante `mock data`.

## 🚀 Tecnologías Utilizadas

- **Core:** React 18, Vite
- **Estilos:** Tailwind CSS 3, CSS Grid/Flexbox
- **Enrutamiento:** React Router DOM v6
- **Iconografía:** Bootstrap Icons

## 🌟 Características Principales

- Diseño minimalista, elegante y 100% responsivo (Mobile-First).
- Uso intensivo de Flexbox y CSS Grid.
- Animaciones suaves, hover effects y transiciones modernas.
- Datos simulados (Canchas, Usuarios, Reservas).
- Navegación fluida tipo Single Page Application (SPA).

## 👥 Roles del Sistema

El sistema implementa vistas específicas para tres tipos de usuarios:

1. **Cliente / Deportista**
   - Exploración y filtrado de canchas.
   - Proceso visual de reserva y pago.
   - Panel de control con historial de reservas y próximas fechas.
   
2. **Administrador**
   - Dashboard con métricas globales del negocio.
   - Vista de ingresos, número de canchas y volumen de reservas.
   
3. **Dueño de Cancha**
   - Gestión simulada de instalaciones propias.
   - Visualización de ingresos y lista de reservas recibidas.

## 📁 Estructura del Proyecto

```text
src/
├── assets/             # Imágenes estáticas y logos
├── components/         # Componentes reutilizables
│   ├── layout/         # Navbar, Footer, Sidebar, Layouts Principales
│   ├── common/         # Componentes genéricos
│   └── courts/         # Componentes específicos de canchas
├── data/               # Archivos Mock (courts.js, reservations.js, users.js)
├── pages/              # Vistas completas
│   ├── auth/           # Login, Registro
│   ├── public/         # Inicio, Catálogo, Detalle, Checkout
│   ├── client/         # Panel del Cliente
│   ├── admin/          # Panel del Administrador
│   └── owner/          # Panel del Dueño
├── App.jsx             # Enrutamiento principal
├── main.jsx            # Punto de entrada de React
└── index.css           # Estilos base de Tailwind y custom CSS
```

## ⚙️ Instalación y Ejecución

Para correr este proyecto en tu entorno local:

1. **Clonar/Descargar** el repositorio.
2. Abrir la terminal en la carpeta del proyecto.
3. Instalar las dependencias:
   ```bash
   npm install
   ```
4. Ejecutar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
5. Abrir el navegador en `http://localhost:5173`.

## 🔑 Credenciales de Prueba

Para acceder a los diferentes dashboards, utiliza los siguientes flujos de login (la contraseña puede ser cualquiera):

- **Cliente:** `cliente@sportreserve.com`
- **Administrador:** `admin@sportreserve.com`
- **Dueño de Cancha:** `owner@sportreserve.com`

---
*Desarrollado como prototipo frontend profesional para materia de Programación Web.*
