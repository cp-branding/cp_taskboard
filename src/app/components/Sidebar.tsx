import { LayoutGrid, Circle, Clock, CheckCircle2, Search, X } from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  activeStatusFilter: string;
  onStatusFilterChange: (status: any) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function Sidebar({ activeStatusFilter, onStatusFilterChange, searchQuery, onSearchChange }: SidebarProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const navItems = [
    { id: 'Alle', Icon: LayoutGrid, tooltip: 'Alle' },
    { id: 'Offen', Icon: Circle, tooltip: 'Offen' },
    { id: 'In Arbeit', Icon: Clock, tooltip: 'In Arbeit' },
    { id: 'Erledigt', Icon: CheckCircle2, tooltip: 'Erledigt' },
  ];

  return (
    <div 
      className="w-[72px] h-screen fixed left-0 top-0 flex flex-col items-center py-10 z-50 transition-all duration-300"
      style={{
        background: 'rgba(255, 255, 255, 0.75)',
        backdropFilter: 'blur(64px)',
        WebkitBackdropFilter: 'blur(64px)',
        boxShadow: '1px 0 0 rgba(255,255,255,0.9), 16px 0 48px -12px rgba(0,0,0,0.06)',
        borderRight: '1px solid rgba(255, 255, 255, 0.6)',
      }}
    >
      {/* CP Logo */}
      <div 
        className="flex items-center justify-center w-[46px] h-[46px] rounded-[14px] mb-12 shadow-sm"
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(40px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.08), inset 0 2px 4px rgba(255,255,255,1)',
          border: '1px solid rgba(255, 255, 255, 0.9)',
        }}
      >
        <span className="font-bold text-[15px] tracking-wide" style={{ color: '#1B2A4A' }}>CP</span>
      </div>

      {/* Nav Items */}
      <div className="flex flex-col gap-9 relative w-full items-center">
        {navItems.map(({ id, Icon, tooltip }) => (
          <button
            key={id}
            onClick={() => onStatusFilterChange(id)}
            className="group relative w-12 h-12 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
            title={tooltip}
          >
            {activeStatusFilter === id && (
              <div 
                className="absolute left-[3px] top-1/2 -translate-y-1/2 w-[4px] h-[26px] rounded-full"
                style={{ 
                  background: '#E8715A',
                  boxShadow: '0 0 16px rgba(232, 113, 90, 0.6)',
                }}
              />
            )}
            <Icon 
              size={24} 
              strokeWidth={1.5}
              className="transition-colors duration-300"
              style={{ color: activeStatusFilter === id ? '#1B2A4A' : '#9CA3AF' }} 
            />
          </button>
        ))}
      </div>

      {/* Search Icon / Toggle */}
      <div className="mt-auto relative w-full flex justify-center">
        <button
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          className="group relative w-12 h-12 flex items-center justify-center transition-all duration-300 hover:-translate-y-1"
          title="Suchen"
        >
          <Search 
            size={24} 
            strokeWidth={1.5} 
            className="transition-colors duration-300"
            style={{ color: (isSearchOpen || searchQuery) ? '#E8715A' : '#9CA3AF' }} 
          />
        </button>
        
        {isSearchOpen && (
          <div 
            className="absolute left-[88px] bottom-0 flex items-center gap-3 px-6 py-3.5 rounded-2xl transition-all duration-300 animate-in fade-in slide-in-from-left-4"
            style={{
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(64px)',
              WebkitBackdropFilter: 'blur(64px)',
              boxShadow: '0 24px 64px -12px rgba(0,0,0,0.15), inset 0 2px 4px rgba(255,255,255,1)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              width: '320px',
            }}
          >
            <Search size={18} style={{ color: '#9CA3AF' }} />
            <input
              autoFocus
              type="text"
              placeholder="Suchen..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="bg-transparent border-none outline-none text-[15px] flex-1 tracking-wide placeholder-gray-400"
              style={{ fontFamily: 'Poppins, sans-serif', color: '#1B2A4A' }}
            />
            {searchQuery && (
              <button onClick={() => { onSearchChange(''); }}>
                <X size={18} style={{ color: '#9CA3AF' }} className="hover:text-red-500 transition-colors duration-200" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}