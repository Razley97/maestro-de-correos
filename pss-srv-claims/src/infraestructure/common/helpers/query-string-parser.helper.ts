export const objectToQueryString = (query: Record<string, any>): string => {
  if (!query) return '';
  const queryString = Object.keys(query)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(query[key])}`,
    )
    .join('&');
  return queryString;
};

// send null for don't replace previous value
export const formatObject = (paramsObject: object) => {
  for (const key in paramsObject) {
    if (paramsObject[key] === null || paramsObject[key] === '') {
      paramsObject[key] = null;
    }
  }
  return paramsObject;
};
