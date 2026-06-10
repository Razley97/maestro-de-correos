function capitalizar(str: string) {
  return str.replace(/(^|\s)\S/g, l => l.toUpperCase());
}

export const formatearFechaConMayusculas = (fechaStr: string) => {
  // Función para capitalizar la primera letra de cada palabra relevante
  // Ejemplo de entrada "j";
  // Debería mostrar "Viernes, 5 de Abril de 2024"

  const partes = fechaStr.split(', ');
  const diaDeLaSemana = capitalizar(partes[0]);
  let [numDia, mes, anio] = partes[1].split(' de ');

  return `${diaDeLaSemana}, ${numDia} de ${capitalizar(mes)} de ${anio}`;
};
