export const transformDateToDDMMYYYFormat = (date: Date): string => {
  return `${date.getDate() + 2}/${date.getMonth() + 1}/${date.getFullYear()}`;
};
