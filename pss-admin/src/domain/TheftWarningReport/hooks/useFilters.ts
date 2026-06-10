import { useState } from 'react';

const useFilters = () => {
  const [filters, setFilters] = useState({});

  const handleFilters = (key: string, value: any): void => {
    setFilters((prevValue: { [key: string]: any }) => ({
      ...prevValue,
      [key]: value,
    }));
  };

  return { filters, handleFilters };
};

export default useFilters;
