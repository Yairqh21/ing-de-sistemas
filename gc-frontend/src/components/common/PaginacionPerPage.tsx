interface PaginacionPerPageProps {
  itemsPerPage: number;
  setItemsPerPage: (value: number) => void;
  setCurrentPage: (value: number) => void;
  className?: string;
}

const PaginacionPerPage: React.FC<PaginacionPerPageProps> = ({
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
  className = "",
}) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-sm text-gray-600 whitespace-nowrap">Mostrar:</span>
      <select
        value={itemsPerPage}
        onChange={(e) => {
          setItemsPerPage(Number(e.target.value));
          setCurrentPage(1);
        }}
        className="px-2 py-2 border border-gray-300 rounded-lg text-sm bg-white
                   focus:outline-none focus:ring-2 focus:ring-[#01D69D] w-full sm:w-auto"
      >
        <option value={5}>5</option>
        <option value={10}>10</option>
        <option value={20}>20</option>
        <option value={50}>50</option>
      </select>
    </div>
  );
};

export default PaginacionPerPage;