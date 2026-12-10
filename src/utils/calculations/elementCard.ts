export const convertTemperature = (temp: number, unit: string): number => {
  if (unit === 'celsius') {
    return temp - 273.15;
  } else if (unit === 'fahrenheit') {
    return ((temp - 273.15) * 9) / 5 + 32;
  }
  return temp;
};
