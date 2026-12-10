import { inputClass } from '../utils/reportHelpers';

export default function MoneyInput({
  value, onChange, placeholder = '0', disabled = false,
}) {
  const displayValue =
    value === '' || value === null || value === undefined
      ? ''
      : Number(value).toLocaleString('vi-VN');

  return (
    <input
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
      placeholder={placeholder}
      disabled={disabled}
      className={inputClass}
    />
  );
}
