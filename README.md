# Portal de Seguros y Siniestros (PSS) — Gama Mobility

Portal completo multi-repo del sistema de Seguros y Siniestros de Gama Mobility, con la feature **Mantenedor de Correos** implementada.

## Repositorios (11 + mock)

```
├── pss-admin/                      # Frontend admin (React 18 + Ant Design 5)
├── pss-front/                      # Frontend publico
├── pss-front-theft-notification/   # Frontend notificacion de robo
├── pss-bff-protected/              # BFF protegido (NestJS 9 + Axios)
├── pss-bff-public/                 # BFF publico
├── pss-srv-claims/                 # Servicio claims principal (NestJS 9 + TypeORM 0.3)
├── pss-srv-claims-public/          # Servicio claims publico
├── pss-srv-mailer-master/          # Servicio de correo master
├── common-srv-mailer/              # Servicio comun de correo (AWS SES + Handlebars)
├── common-srv-docs/                # Servicio comun de documentos
├── gama-pss-tf/                    # Infraestructura Terraform
└── mock-server/                    # Mock BFF para desarrollo local (Express)
```

## Feature: Mantenedor de Correos

Modulo CRUD para gestionar los destinatarios de las notificaciones por correo electronico del sistema.

### Repos modificados

**pss-admin** (Frontend)
- `src/domain/MailRecipients/` — Componente principal, modales, hooks, tipos
- `src/requests/mail-recipients/` — Llamadas API
- `src/App.tsx` — Theme global (colorPrimary verde #3CC68A)
- `src/components/Sider/index.tsx` — Sidebar con item "Mantenedor de correos"
- `src/routes/index.tsx` — Ruta `/maestro-de-correos`

**pss-srv-claims** (Backend)
- `src/domain/mail-master/entities/` — Entidades TypeORM (MailRecipient, RecipientType, NotificationType)
- `src/application/mail-master/` — Servicio CRUD + DTOs con validacion
- `src/presentation/mail-master/` — Controller REST + Module
- `src/infraestructure/migrations/` — Migracion SQL (schema mail_master, tablas, seeds)

**pss-bff-protected** (BFF)
- `src/application/v1/mail-master/` — Servicio proxy HTTP
- `src/presentation/v1/mail-master/` — Controller con permisos + Module
- `src/infraestructure/auth/enums/` — Permisos PSS_MAIL_MASTER_VIEW/EDIT

### Funcionalidades
- Listado paginado server-side con filtros (busqueda texto + tipo de notificacion)
- Crear destinatario (nombre, correo, telefono, tipo destinatario, tipos de notificacion)
- Editar destinatario + toggle activo/inactivo
- Eliminar destinatario (soft delete)
- 6 tipos de destinatario: Abogado, Liquidador, Cia. Seguros, Corredor, Analista, Administrador
- 8 tipos de notificacion: declaracion siniestro, robo, reclamo, preventivos 1-2, correos 3-4, cierre

## Setup Local (Mock)

```bash
# 1. Levantar mock BFF
cd mock-server
npm install
node server.js
# Mock BFF en http://localhost:4000

# 2. Levantar frontend
cd ../pss-admin
npm install --ignore-scripts
REACT_APP_API=http://localhost:4000 PORT=3001 npm start
# Frontend en http://localhost:3001/maestro-de-correos
```

## Stack
- React 18 + Ant Design 5 + TypeScript
- NestJS 9 + TypeORM 0.3 + PostgreSQL Aurora 15.3
- AWS SES + Handlebars (correos)
- Terraform (infraestructura)
- Esquema de colores verde (#3CC68A) alineado con entorno QA
