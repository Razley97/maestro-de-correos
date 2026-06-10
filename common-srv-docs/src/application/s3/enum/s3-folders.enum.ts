export enum S3Sites {
  PSS = 'portal-seguros-y-siniestros',
  PSP = 'portal-servicios-y-proveedores',
  PLOP = 'portal-leasing-operativo',
  TEMP = 'temporal',
}

export enum S3Folders {
  // portal-seguros-y-siniestros
  CLAIM_ANALYSIS = 'analisis-de-siniestros',
  TEMPLATE_FILES = 'template-files',

  // portal-servicios-y-proveedores
  OS_SERVICES = 'os-files',

  // portal-leasing-operativo
  DRIVER_LICENSE = 'licencias-de-conducir',
  IDENTITY_DOCUMENT = 'cedulas-de-identidad',
}
