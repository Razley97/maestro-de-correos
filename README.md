# Maestro de Correos - Portal de Seguros y Siniestros (PSS)

Modulo CRUD para gestionar los destinatarios de notificaciones por correo electronico del sistema PSS de Gama Mobility.

## Estructura

```
├── pss-admin/          # Frontend (React 18 + Ant Design 5)
├── pss-srv-claims/     # Backend (NestJS 9 + TypeORM 0.3 + PostgreSQL)
├── pss-bff-protected/  # BFF Proxy (NestJS 9 + Axios)
└── mock-server/        # Mock BFF para desarrollo local (Express)
```

## Archivos por Repositorio

### pss-admin (Frontend)
- `src/domain/MailRecipients/` — Componente principal, modales, hooks, tipos
- `src/requests/mail-recipients/` — Llamadas API
- `src/App.tsx` — Theme global (colorPrimary verde)
- `src/components/Sider/index.tsx` — Sidebar con item "Mantenedor de correos"
- `src/routes/index.tsx` — Ruta `/maestro-de-correos`

### pss-srv-claims (Backend)
- `src/domain/mail-master/entities/` — Entidades TypeORM (MailRecipient, RecipientType, NotificationType)
- `src/application/mail-master/` — Servicio CRUD + DTOs con validacion
- `src/presentation/mail-master/` — Controller REST + Module
- `src/infraestructure/migrations/` — Migracion SQL (schema, tablas, seeds)

### pss-bff-protected (BFF)
- `src/application/v1/mail-master/` — Servicio proxy HTTP
- `src/presentation/v1/mail-master/` — Controller con permisos + Module
- `src/infraestructure/auth/enums/` — Permisos PSS_MAIL_MASTER_VIEW/EDIT

### mock-server
- `server.js` — Mock Express con 6 recipients seeded, todos los endpoints

## Setup Local (Mock)

```bash
cd mock-server
npm install
node server.js
# Mock BFF en http://localhost:4000

cd ../pss-admin
npm install --ignore-scripts
REACT_APP_API=http://localhost:4000 PORT=3001 npm start
# Frontend en http://localhost:3001/maestro-de-correos
```

## Funcionalidades
- Listado paginado con filtros (busqueda texto + tipo de notificacion)
- Crear destinatario (nombre, correo, telefono, tipo destinatario, tipos de notificacion)
- Editar destinatario + toggle activo/inactivo
- Eliminar destinatario (soft delete)
- 6 tipos de destinatario: Abogado, Liquidador, Cia. Seguros, Corredor, Analista, Administrador
- 8 tipos de notificacion: declaracion siniestro, robo, reclamo, preventivos 1-2, correos 3-4, cierre

## Stack
- React 18 + Ant Design 5 + TypeScript
- NestJS 9 + TypeORM 0.3 + PostgreSQL Aurora 15.3
- Esquema de colores verde (#3CC68A) alineado con QA
