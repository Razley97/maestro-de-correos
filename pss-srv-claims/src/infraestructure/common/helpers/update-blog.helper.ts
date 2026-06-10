import _ from 'lodash';

export const claveMetadata = () => {
  return {
    /*     "id": {
      "seccion": "General",
      "title": "ID"
    }, */
    shortId: {
      seccion: 'General',
      title: 'Short ID',
    },
    claimDate: {
      seccion: 'Antecedentes del siniestro',
      title: 'Fecha del Siniestro',
    },
    claimTime: {
      seccion: 'Antecedentes del siniestro',
      title: 'Hora del Siniestro',
    },
    hasAPoliceReport: {
      seccion: 'Antecedentes del siniestro',
      title: '¿Este siniestro tiene parte o denuncia policial?',
    },
    description: {
      seccion: 'Descripción del accidente',
      title: 'Relate finalmente como ocurrió el siniestro',
    },
    vehicleDamageComponents: {
      seccion: 'Descripción del accidente',
      title: 'Partes o piezas afectadas del vehículo',
    },
    additionalNotes: {
      seccion: 'Descripción del accidente',
      title: 'Otras observaciones',
    },
    'claimCause.id': {
      seccion: 'Descripción del accidente',
      title: 'ID de la Causa del Siniestro',
    },
    'claimCause.name': {
      seccion: 'Descripción del accidente',
      title: 'Causa del siniestro',
    },
    'claimCause.claimType.id': {
      seccion: 'Descripción del accidente',
      title: 'ID del Tipo de Siniestro',
    },
    'claimCause.claimType.name': {
      seccion: 'Descripción del accidente',
      title: 'Tipo del siniestro',
    },
    'declarant.identifierType': {
      seccion: 'Datos de declarante',
      title: 'Tipo de Identificación del Declarante',
    },
    'declarant.customerName': {
      seccion: 'Datos de declarante',
      title: 'Nombre/Razón social',
    },
    'declarant.customerIdentityNumber': {
      seccion: 'Datos de declarante',
      title: 'Rut o Pasaporte del cliente',
    },
    'declarant.declarantIdentityNumber': {
      seccion: 'Datos de declarante',
      title: 'Rut o Pasaporte del declarante',
    },
    'declarant.declarantFullName': {
      seccion: 'Datos de declarante',
      title: 'Nombre completo del declarante',
    },
    'declarant.phoneNumber': {
      seccion: 'Datos de declarante',
      title: 'Teléfono del declarante',
    },
    'declarant.emails': {
      seccion: 'Datos de declarante',
      title: 'Correo electrónico del declarante',
    },
    'driver.identifierType': {
      seccion: 'Datos del conductor',
      title: 'Tipo de Identificación del Conductor',
    },
    'driver.identityNumber': {
      seccion: 'Datos del conductor',
      title: 'Rut o Pasaporte del Conductor',
    },
    'driver.fullName': {
      seccion: 'Datos del conductor',
      title: 'Nombre completo del conductor',
    },
    'driver.phoneNumber': {
      seccion: 'Datos del conductor',
      title: 'Teléfono del conductor',
    },
    'driver.emails': {
      seccion: 'Datos del conductor',
      title: 'Correo electrónico del conductor',
    },
    'driver.isConsideredGuilty': {
      seccion: 'Datos del conductor',
      title: 'Conductor Considerado Culpable',
    },
    'driver.hasValidLicense': {
      seccion: 'Datos del conductor',
      title: '¿Licencia vigente?',
    },
    'driver.licenseValidityStartDate': {
      seccion: 'Datos del conductor',
      title: 'Vigencia licencia desde',
    },
    'driver.licenseValidityEndDate': {
      seccion: 'Datos del conductor',
      title: 'Vigencia licencia hasta',
    },
    'driver.licenseClass.id': {
      seccion: 'Datos del conductor',
      title: 'ID de la Clase de Licencia del Conductor',
    },
    'driver.licenseClass.name': {
      seccion: 'Datos del conductor',
      title: 'Clase de licencia',
    },
    'driver.licenseType.id': {
      seccion: 'Datos del conductor',
      title: 'ID del Tipo de Licencia del Conductor',
    },
    'driver.licenseType.name': {
      seccion: 'Datos del conductor',
      title: 'Tipo de licencia',
    },
    'vehicle.id': {
      seccion: 'General',
      title: 'ID del Vehículo',
    },
    'vehicle.deviceId': {
      seccion: 'General',
      title: 'ID del Dispositivo del Vehículo',
    },
    'vehicle.year': {
      seccion: 'General',
      title: 'Año del Vehículo',
    },
    'vehicle.model': {
      seccion: 'General',
      title: 'Modelo del Vehículo',
    },
    'vehicle.brand': {
      seccion: 'General',
      title: 'Marca del Vehículo',
    },
    'vehicle.isActive': {
      seccion: 'General',
      title: 'Estado de Actividad del Vehículo',
    },
    'signages.id': {
      seccion: 'Descripción del accidente',
      title: 'ID del Elemento de Señalización',
    },
    'signages.name': {
      seccion: 'Descripción del accidente',
      title: 'Señalética',
    },
    'policeReport.policeStationReference': {
      seccion: 'Antecedentes del siniestro',
      title: 'Unidad policial del parte',
    },
    /* 'policeReport.declarationDate': {
      seccion: 'Antecedentes del siniestro',
      title: 'Fecha de declaración del parte',
    }, */
    'policeReport.policeReportNumber': {
      seccion: 'Antecedentes del siniestro',
      title: 'Número de parte policial',
    },
    'policeReport.hasACourtDate': {
      seccion: 'Antecedentes del siniestro',
      title: 'Citación al juzgado',
    },
    'policeReport.hasARetainedLicense': {
      seccion: 'Antecedentes del siniestro',
      title: 'Retención de la licencia',
    },
    'policeReport.reportDate': {
      seccion: 'Antecedentes del siniestro',
      title: 'Fecha del parte',
    },
    'policeReport.alcoholTestConducted': {
      seccion: 'Antecedentes del siniestro',
      title: '¿Se realizó prueba de alcoholemia?',
    },
    'policeReport.InjuriesOcurred': {
      seccion: 'Antecedentes del siniestro',
      title: '¿Hubo lesionados?',
    },
    'policeReport.judicialCourt.id': {
      seccion: 'Antecedentes del siniestro',
      title: 'ID del Juzgado',
    },
    'policeReport.judicialCourt.name': {
      seccion: 'Antecedentes del siniestro',
      title: 'Nombre del juzgado',
    },
    'policeReport.judicialCourt.citationDate': {
      seccion: 'Antecedentes del siniestro',
      title: 'Fecha de citación del juzgado',
    },
    'address.streetAndNumber': {
      seccion: 'Antecedentes del siniestro',
      title: 'Dirección del siniestro',
    },
    'address.city': {
      seccion: 'Antecedentes del siniestro',
      title: 'Ciudad',
    },
    /* 'address.commune.id': {
      seccion: 'Antecedentes del siniestro',
      title: 'ID de la Comuna',
    }, */
    'address.commune.communeName': {
      seccion: 'Antecedentes del siniestro',
      title: 'Comuna',
    },
    /* 'address.commune.region.id': {
      seccion: 'Antecedentes del siniestro',
      title: 'ID de la Región',
    }, */
    'address.commune.region.regionName': {
      seccion: 'Antecedentes del siniestro',
      title: 'Región',
    },
    'claimStatus.id': {
      seccion: 'General',
      title: 'ID del Estado del Reclamo',
    },
    'claimStatus.name': {
      seccion: 'General',
      title: 'Nombre del Estado del Siniestro',
    },
    'claimStatus.rejectionReason': {
      seccion: 'General',
      title: 'Motivo de Rechazo del Siniestro',
    },
    'thirdPartyInvolved.id': {
      seccion: 'Daños a terceros',
      title: 'ID del Tercero Involucrado',
    },
    'thirdPartyInvolved.propertyInvolved': {
      seccion: 'Daños a terceros',
      title: '¿Autos y/o otros bienes involucrados?',
    },
    'thirdPartyInvolved.peopleInjured': {
      seccion: 'Daños a terceros',
      title: '¿Terceros con lesiones corporales?',
    },
    'thirdPartyInvolved.thirdPartyInformationAvailable': {
      seccion: 'Daños a terceros',
      title: '¿Tiene información del terceros?',
    },
    'thirdPartyInvolved.thirdPartyInvolvedInformation': {
      seccion: 'Daños a terceros',
      title: 'Información del Tercero',
    },
    'thirdPartyInvolved.thirdPartyInvolvedInformation.id': {
      seccion: 'Daños a terceros',
      title: 'ID de la Información del Tercero Involucrado',
    },
    'thirdPartyInvolved.thirdPartyInvolvedInformation.damageType': {
      seccion: 'Daños a terceros',
      title: 'Tipo de Daño',
    },
    'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyInvolvedId': {
      seccion: 'Daños a terceros',
      title: 'ID del Tercero Involucrado',
    },
    'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyVehicleInformationId':
      {
        seccion: 'Daños a terceros',
        title: 'ID de la Información del Vehículo del Tercero Involucrado',
      },
    /*  "thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyPersonOrPropertyInformationId": {
    "seccion": "Daños a terceros",
    "title": "ID de la Información de la Persona o Propiedad del Tercero Involucrado"
    }, */
    'thirdPartyInvolved.thirdPartyInvolvedInformation.thirdPartyVehicleInformation':
      {
        seccion: 'Daños a terceros',
        title: 'Información del Vehículo del Tercero Involucrado',
      },
    /*  "thirdPartyPersonOrPropertyInformation.id": {
    "seccion": "Daños a terceros",
    "title": "ID de la Información de la Persona o Propiedad del Tercero Involucrado"
    }, */
    'thirdPartyPersonOrPropertyInformation.damageDescription': {
      seccion: 'Daños a terceros',
      title: 'Detalle del daño',
    },
    'thirdPartyPersonOrPropertyInformation.damageDetail': {
      seccion: 'Daños a terceros',
      title: 'Tipo de bien y/o lesión física',
    },
    'thirdPartyPersonOrPropertyInformation.contactName': {
      seccion: 'Daños a terceros',
      title: 'Nombre de contacto',
    },
    'thirdPartyPersonOrPropertyInformation.phoneContact': {
      seccion: 'Daños a terceros',
      title: 'Teléfono de contacto',
    },
    'thirdPartyPersonOrPropertyInformation.additionalNotes': {
      seccion: 'Daños a terceros',
      title: 'Otro dato',
    },
    'thirdPartyVehicleInformation.damageDescription': {
      seccion: 'Daños a terceros',
      title: 'Detalle del daño',
    },
    'thirdPartyVehicleInformation.vehiclePlate': {
      seccion: 'Daños a terceros',
      title: 'Patente del tercero',
    },
    'thirdPartyVehicleInformation.identityNumber': {
      seccion: 'Daños a terceros',
      title: 'Rut del tercero',
    },
    'thirdPartyVehicleInformation.thirdPartyFullName': {
      seccion: 'Daños a terceros',
      title: 'Nombre completo del tercero',
    },
    'thirdPartyVehicleInformation.phoneNumber': {
      seccion: 'Daños a terceros',
      title: 'Teléfono del tercero',
    },
    'thirdPartyVehicleInformation.hasInsurance': {
      seccion: 'Daños a terceros',
      title: '¿Tiene seguro el tercero?',
    },
    'thirdPartyVehicleInformation.alcoholTestConducted': {
      seccion: 'Daños a terceros',
      title: '¿Alcoholemia del tercero?',
    },
    'thirdPartyVehicleInformation.email': {
      seccion: 'Daños a terceros',
      title: 'Correo electrónico del tercero',
    },
    'documents.id': {
      seccion: 'Adjuntar documentos',
      title: 'ID del Documento',
    },
    'documents.filename': {
      seccion: 'Adjuntar documentos',
      title: 'Nombre del Archivo',
    },
    'documents.state': {
      seccion: 'Adjuntar documentos',
      title: 'Estado del Documento',
    },
    'documents.required': {
      seccion: 'Adjuntar documentos',
      title: 'Documento Requerido',
    },
    'documents.createdAt': {
      seccion: 'Adjuntar documentos',
      title: 'Fecha de Creación del Documento',
    },
    'documents.updatedAt': {
      seccion: 'Adjuntar documentos',
      title: 'Fecha de Actualización del Documento',
    },
    'documents.documentType.id': {
      seccion: 'Adjuntar documentos',
      title: 'ID del Tipo de Documento',
    },
    'documents.documentType.name': {
      seccion: 'Adjuntar documentos',
      title: 'Nombre del Tipo de Documento',
    },
    'documents.documentType.code': {
      seccion: 'Adjuntar documentos',
      title: 'Código del Tipo de Documento',
    },
    'serviceOrder.osId': {
      seccion: 'General',
      title: 'Orden de Servicio',
    },
    'serviceOrder.osType': {
      seccion: 'General',
      title: 'Grupo de OS',
    },
    'serviceOrder.osTypeDescription': {
      seccion: 'General',
      title: 'Descripción del Tipo de Orden de Servicio',
    },
    'serviceOrder.policyNumber': {
      seccion: 'General',
      title: 'N° Póliza',
    },
    'serviceOrder.prime': {
      seccion: 'General',
      title: 'Prima',
    },
    'serviceOrder.deductible': {
      seccion: 'General',
      title: 'Deducible',
    },
    'serviceOrder.osGroup': {
      seccion: 'General',
      title: 'Tipo de OS',
    },
    'serviceOrder.claimWarranty': {
      seccion: 'General',
      title: 'Reclamación de garantía',
    },
    'serviceOrder.customerRut': {
      seccion: 'General',
      title: 'Rut cliente',
    },
    'serviceOrder.customerName': {
      seccion: 'General',
      title: 'Nombre cliente',
    },
    'serviceOrder.contractSupervisor': {
      seccion: 'General',
      title: 'Supervisor contrato',
    },
    'serviceOrder.contractSupervisorEmail': {
      seccion: 'General',
      title: 'Correo del Supervisor de Contrato',
    },
    'serviceOrder.insuranceCompanyClaimId': {
      seccion: 'General',
      title: 'N° Siniestro Cia. Seguros',
    },
    'serviceOrder.workshopEntryDate': {
      seccion: 'General',
      title: 'Fecha entrada al taller',
    },
    'serviceOrder.workshopDepartureDate': {
      seccion: 'General',
      title: 'Fecha de salida del taller',
    },
    'serviceOrder.daysInWorkshop': {
      seccion: 'General',
      title: 'Días en taller',
    },
    'serviceOrder.claimCost': {
      seccion: 'General',
      title: 'Valor del siniestro',
    },
    'serviceOrder.damageDetails': {
      seccion: 'General',
      title: 'Detalles de daños',
    },
    'totalLossAnalysis.lossType': {
      seccion: 'General',
      title: 'Tipo de siniestro',
    },
    'totalLossAnalysis.lossDescription': {
      seccion: 'General',
      title: 'Descripcion PT',
    },
    'totalLossAnalysis.coverage': {
      seccion: 'General',
      title: 'Cobertura',
    },
    'totalLossAnalysis.lossDeclaredDate': {
      seccion: 'General',
      title: 'Fecha decretada',
    },
    'totalLossAnalysis.lossLocation': {
      seccion: 'General',
      title: 'Ubicación PT',
    },
    'totalLossAnalysis.reportedTheft': {
      seccion: 'General',
      title: 'Robo Reportado',
    },
    'totalLossAnalysis.hasGps': {
      seccion: 'General',
      title: '¿Tiene GPS?',
    },
    'totalLossAnalysis.gpsCompany': {
      seccion: 'General',
      title: 'Nombre empresa GPS',
    },
    'totalLossAnalysis.gpsStatus': {
      seccion: 'General',
      title: 'Estado GPS',
    },
    'totalLossAnalysis.lossManage': {
      seccion: 'General',
      title: 'Pasar a Gestión PT',
    },
    'totalLossAnalysis.hasKeys': {
      seccion: 'General',
      title: 'Llaves',
    },
    'totalLossAnalysis.dateKeysReceived': {
      seccion: 'General',
      title: 'Fecha recepción llaves',
    },
    'totalLossAnalysis.receptorKeysName': {
      seccion: 'General',
      title: 'Nombre de quien recibe',
    },
    'totalLossAnalysis.foundVehicle': {
      seccion: 'General',
      title: '¿Vehículo hallado?',
    },
    'totalLossAnalysis.foundVehicleDate': {
      seccion: 'General',
      title: 'Fecha hallazgo',
    },
    'totalLossAnalysis.foundVehicleReport': {
      seccion: 'General',
      title: '¿Parte de hallazgo?',
    },
    'totalLossAnalysis.foundVehicleReportSentBy': {
      seccion: 'General',
      title: '¿Parte enviado por?',
    },
    'generalManagement.createLegalCase': {
      seccion: 'General',
      title: '¿Crear caso legal?',
    },
    'generalManagement.claimCategory': {
      seccion: 'General',
      title: 'Categoría del siniestro',
    },
    'generalManagement.mailSendingDate1': {
      seccion: 'General',
      title: 'Fecha de envío correo 1',
    },
    'generalManagement.mailSendingDate2': {
      seccion: 'General',
      title: 'Fecha de envío correo 2',
    },
    'generalManagement.mailSendingDate3': {
      seccion: 'General',
      title: 'Fecha de envío de resolución',
    },
    'generalManagement.isReceivedExceptionally': {
      seccion: 'General',
      title: 'Acogido excepcional?',
    },
    'generalManagement.receivedExceptionallyNote': {
      seccion: 'General',
      title: 'Otros',
    },
    'generalManagement.racReservationNumber': {
      seccion: 'General',
      title: 'N° reserva RAC',
    },
    'generalManagement.authorizedDriver': {
      seccion: 'General',
      title: '¿Conductor autorizado?',
    },
    'generalManagement.rescuedVehicle': {
      seccion: 'General',
      title: '¿Retiro/Rescate vehículos?',
    },
    'generalManagement.rescuedVehicleDate': {
      seccion: 'General',
      title: 'Fecha de retiro/rescate',
    },
    'generalManagement.rescuedVehicleLocation': {
      seccion: 'General',
      title: 'Lugar de retiro/rescate',
    },
  };
};

export const formatedBoolean = (value) => {
  if (typeof value === 'boolean') {
    return value ? 'sí' : 'no';
  } else {
    return value;
  }
};

export const convertirAFechaCorta = (fecha) => {
  const fechaObjeto = new Date(fecha);

  const año = fechaObjeto.getFullYear();
  const mes = String(fechaObjeto.getMonth() + 1).padStart(2, '0'); // Sumar 1 porque los meses van de 0 a 11
  const dia = String(fechaObjeto.getDate()).padStart(2, '0');

  return `${año}-${mes}-${dia}`;
};

export const transformToTimeString = (cadenaFecha) => {
  if (!(cadenaFecha instanceof Date) && isNaN(Date.parse(cadenaFecha))) {
    return cadenaFecha;
  }
  const fechaObjeto = new Date(cadenaFecha);

  const horas = String(fechaObjeto.getHours()).padStart(2, '0');
  const minutos = String(fechaObjeto.getMinutes()).padStart(2, '0');
  const segundos = String(fechaObjeto.getSeconds()).padStart(2, '0');

  return `${horas}:${minutos}:${segundos}`;
};

export const cloneFullObject = (obj: object) => {
  return _.cloneDeep(obj);
};

export const isObjectEmpty = (obj: object) => {
  return Object.keys(obj).length === 0;
};

export const flattenObject = (obj) => {
  const flatObj = {};

  const flattenHelper = (currentObject, path = '') => {
    for (const key in currentObject) {
      const newPath = path ? `${path}.${key}` : key; // Build the new key path
      const value = currentObject[key];

      if (typeof value === 'object' && value !== null) {
        flattenHelper(value, newPath); // Recursively flatten nested objects
      } else {
        flatObj[newPath] = value; // Set the key-value pair on the flat object
      }
    }
  };

  flattenHelper(obj);
  return flatObj;
};

export const replaceDashWithNull = (obj) => {
  for (const key in obj) {
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      replaceDashWithNull(obj[key]);
    } else if (obj[key] === '-') {
      obj[key] = null;
    }
  }
  return obj;
};
