const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// --- Seed data ---
const recipientTypes = [
  { id: uuidv4(), name: 'Abogado', description: 'Abogado asignado al caso', isActive: true },
  { id: uuidv4(), name: 'Liquidador', description: 'Liquidador de siniestros', isActive: true },
  { id: uuidv4(), name: 'Cia. Seguros', description: 'Compania de seguros', isActive: true },
  { id: uuidv4(), name: 'Corredor', description: 'Corredor de seguros', isActive: true },
  { id: uuidv4(), name: 'Analista', description: 'Analista de siniestros', isActive: true },
  { id: uuidv4(), name: 'Administrador', description: 'Administrador del sistema', isActive: true },
];

const notificationTypes = [
  { id: uuidv4(), name: 'Correo declaracion siniestro', description: 'Notificacion de nueva declaracion de siniestro', isActive: true },
  { id: uuidv4(), name: 'Correo notificacion de robo', description: 'Notificacion de robo de vehiculo', isActive: true },
  { id: uuidv4(), name: 'Correo de generacion de reclamo', description: 'Notificacion de generacion de reclamo', isActive: true },
  { id: uuidv4(), name: 'Correo preventivo 1 (A. Siniestro)', description: 'Primer correo preventivo', isActive: true },
  { id: uuidv4(), name: 'Correo preventivo 2 (A. Siniestro)', description: 'Segundo correo preventivo', isActive: true },
  { id: uuidv4(), name: 'Correo 3 (A. Siniestro)', description: 'Tercer correo de analisis', isActive: true },
  { id: uuidv4(), name: 'Correo 4 (A. Siniestro)', description: 'Cuarto correo de analisis', isActive: true },
  { id: uuidv4(), name: 'Correo cierre del reclamo', description: 'Notificacion de cierre del reclamo', isActive: true },
];

// --- In-memory recipients ---
let recipients = [
  {
    id: uuidv4(),
    fullName: 'Juan Perez',
    email: 'juan.perez@example.com',
    phoneNumber: '+56912345678',
    isActive: true,
    isDeleted: false,
    recipientType: recipientTypes[4], // Analista
    notificationTypes: [notificationTypes[0], notificationTypes[2]],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    fullName: 'Maria Lopez',
    email: 'maria.lopez@seguros.cl',
    phoneNumber: '+56987654321',
    isActive: true,
    isDeleted: false,
    recipientType: recipientTypes[2], // Cia. Seguros
    notificationTypes: [notificationTypes[0], notificationTypes[1], notificationTypes[7]],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    fullName: 'Carlos Gonzalez',
    email: 'carlos.gonzalez@legal.cl',
    phoneNumber: '+56911223344',
    isActive: false,
    isDeleted: false,
    recipientType: recipientTypes[0], // Abogado
    notificationTypes: [notificationTypes[3], notificationTypes[4], notificationTypes[5], notificationTypes[6]],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    fullName: 'Ana Rodriguez',
    email: 'ana.rodriguez@corredor.cl',
    phoneNumber: '+56955667788',
    isActive: true,
    isDeleted: false,
    recipientType: recipientTypes[3], // Corredor
    notificationTypes: [notificationTypes[0], notificationTypes[7]],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    fullName: 'Pedro Soto',
    email: 'pedro.soto@liquidador.cl',
    phoneNumber: '+56944332211',
    isActive: true,
    isDeleted: false,
    recipientType: recipientTypes[1], // Liquidador
    notificationTypes: [notificationTypes[2], notificationTypes[3]],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    fullName: 'Laura Martinez',
    email: 'laura.martinez@admin.cl',
    phoneNumber: '+56933221100',
    isActive: true,
    isDeleted: false,
    recipientType: recipientTypes[5], // Administrador
    notificationTypes: notificationTypes.slice(0, 4),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// --- BFF routes (same paths as pss-bff-protected) ---
const BASE = '/dev/api/v1/pss-bff-protected/mail-master';

// GET recipients (paginated + filtered)
app.get(`${BASE}/recipients`, (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const keyword = (req.query.keyword || '').toLowerCase();
  const notificationTypeId = req.query.notificationTypeId;
  const isActive = req.query.isActive;

  let filtered = recipients.filter((r) => !r.isDeleted);

  if (keyword) {
    filtered = filtered.filter(
      (r) => r.fullName.toLowerCase().includes(keyword) || r.email.toLowerCase().includes(keyword)
    );
  }

  if (notificationTypeId) {
    filtered = filtered.filter((r) => r.notificationTypes.some((nt) => nt.id === notificationTypeId));
  }

  if (isActive !== undefined) {
    filtered = filtered.filter((r) => r.isActive === (isActive === 'true'));
  }

  const orderBy = req.query.orderBy || 'DESC';
  filtered.sort((a, b) => {
    const cmp = new Date(a.createdAt) - new Date(b.createdAt);
    return orderBy === 'DESC' ? -cmp : cmp;
  });

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  res.json({ recipients: paginated, count: filtered.length });
});

// GET recipient by id
app.get(`${BASE}/recipients/:id`, (req, res) => {
  const r = recipients.find((r) => r.id === req.params.id && !r.isDeleted);
  if (!r) return res.status(404).json({ message: 'Recipient not found' });
  res.json(r);
});

// POST create recipient
app.post(`${BASE}/recipients`, (req, res) => {
  const { fullName, email, phoneNumber, recipientTypeId, notificationTypeIds } = req.body;

  const recipientType = recipientTypes.find((rt) => rt.id === recipientTypeId);
  if (!recipientType) return res.status(400).json({ message: 'Invalid recipientTypeId' });

  const nTypes = notificationTypes.filter((nt) => notificationTypeIds.includes(nt.id));
  if (nTypes.length !== notificationTypeIds.length) {
    return res.status(400).json({ message: 'Invalid notificationTypeIds' });
  }

  const newRecipient = {
    id: uuidv4(),
    fullName,
    email,
    phoneNumber: phoneNumber || null,
    isActive: true,
    isDeleted: false,
    recipientType,
    notificationTypes: nTypes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  recipients.push(newRecipient);
  res.status(201).json(newRecipient);
});

// PUT update recipient
app.put(`${BASE}/recipients/:id`, (req, res) => {
  const idx = recipients.findIndex((r) => r.id === req.params.id && !r.isDeleted);
  if (idx === -1) return res.status(404).json({ message: 'Recipient not found' });

  const { fullName, email, phoneNumber, recipientTypeId, notificationTypeIds, isActive } = req.body;

  if (fullName !== undefined) recipients[idx].fullName = fullName;
  if (email !== undefined) recipients[idx].email = email;
  if (phoneNumber !== undefined) recipients[idx].phoneNumber = phoneNumber;
  if (isActive !== undefined) recipients[idx].isActive = isActive;

  if (recipientTypeId) {
    const rt = recipientTypes.find((rt) => rt.id === recipientTypeId);
    if (!rt) return res.status(400).json({ message: 'Invalid recipientTypeId' });
    recipients[idx].recipientType = rt;
  }

  if (notificationTypeIds) {
    const nTypes = notificationTypes.filter((nt) => notificationTypeIds.includes(nt.id));
    recipients[idx].notificationTypes = nTypes;
  }

  recipients[idx].updatedAt = new Date().toISOString();
  res.json(recipients[idx]);
});

// DELETE recipient (soft delete)
app.delete(`${BASE}/recipients/:id`, (req, res) => {
  const idx = recipients.findIndex((r) => r.id === req.params.id && !r.isDeleted);
  if (idx === -1) return res.status(404).json({ message: 'Recipient not found' });

  recipients[idx].isDeleted = true;
  recipients[idx].isActive = false;
  recipients[idx].updatedAt = new Date().toISOString();
  res.json({ message: 'Recipient deleted successfully' });
});

// GET catalogs
app.get(`${BASE}/recipient-types`, (_req, res) => {
  res.json(recipientTypes.filter((rt) => rt.isActive));
});

app.get(`${BASE}/notification-types`, (_req, res) => {
  res.json(notificationTypes.filter((nt) => nt.isActive));
});

// Health check
app.get('/status', (_req, res) => res.json({ status: 'ok' }));

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Mock BFF server running on http://localhost:${PORT}`);
  console.log(`Mail Master endpoints: ${BASE}/recipients`);
  console.log(`Seeded ${recipients.length} recipients, ${recipientTypes.length} recipient types, ${notificationTypes.length} notification types`);
});
