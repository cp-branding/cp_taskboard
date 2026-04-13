interface FilterBarProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export function FilterBar({ 
  activeFilter, 
  onFilterChange
}: FilterBarProps) {
  const categoryFilters = [
    'Alle',
    'Finanzen',
    'Projekte',
    'Neukundengewinnung',
    'Kurse',
    'Admin'
  ];

  return (
    <div className="space-y-6">
      {/* Category Filters */}
      <div className="flex items-center gap-5">
        <span 
          className="text-[15px] font-medium whitespace-nowrap tracking-wide"
          style={{
            fontFamily: 'Poppins, sans-serif',
            color: '#8A94A6',
          }}
        >
          Kategorie:
        </span>
        <div className="flex gap-4 flex-wrap">
          {categoryFilters.map((filter) => (
            <button
              key={filter}
              onClick={() => onFilterChange(filter)}
              className="px-6 py-3 rounded-[14px] text-[14px] font-medium transition-all duration-300 hover:-translate-y-1"
              style={{
                fontFamily: 'Poppins, sans-serif',
                background: activeFilter === filter ? '#E8715A' : 'rgba(255, 255, 255, 0.75)',
                color: activeFilter === filter ? '#FFFFFF' : '#1B2A4A',
                backdropFilter: activeFilter === filter ? 'none' : 'blur(64px)',
                WebkitBackdropFilter: activeFilter === filter ? 'none' : 'blur(64px)',
                boxShadow: activeFilter === filter 
                  ? '0 12px 32px -8px rgba(232, 113, 90, 0.5), 0 4px 16px -4px rgba(232, 113, 90, 0.4)' 
                  : '0 8px 32px -8px rgba(0,0,0,0.08), inset 0 2px 4px rgba(255,255,255,1)',
                border: activeFilter === filter ? 'none' : '1px solid rgba(255, 255, 255, 0.8)',
              }}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}