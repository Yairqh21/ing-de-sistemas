import { Filter } from "lucide-react";

interface FilterSelectProps {
  icon?: React.ReactNode;       
  value: string;              
  onChange: (value: string) => void; 
  options: { value: string; label: string }[]; 
  className?: string;
  placeHolder: string;
}

export const FilterSelect: React.FC<FilterSelectProps> = ({
  icon = <Filter className="w-4 h-4" />,
  value,
  onChange,
  options,
  className = "",
  placeHolder = "",
}) => {
  return (
    <div className={`relative ${className}`}>
      {icon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 z-10">
          {icon}
        </span>
      )}

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-800
          focus:outline-none focus:ring-2 focus:ring-[#01D69D] text-sm sm:w-auto`}
      >
        {placeHolder && (
          <option value="" disabled>
            {placeHolder}
          </option>
        )}

        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};