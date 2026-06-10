import { useState } from 'react';

const useFilters = () => {
  const [filters, setFilters] = useState<{ [key: string]: any }>({});

  const handleFilters = (key: string, value: any): void => {
    setFilters((prevValue) => ({
      ...prevValue,
      [key]: value,
    }));
  };

  const clearFilters = (): void => {
    setFilters({});
  };

  return { filters, handleFilters, clearFilters };
};

export default useFilters;
