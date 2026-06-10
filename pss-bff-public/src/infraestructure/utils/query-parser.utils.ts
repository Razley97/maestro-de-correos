export const objectToQueryString = (query: Record<string, any>): string => {
  const queryString = Object.keys(query)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(query[key])}`,
    )
    .join('&');
  return queryString;
};
