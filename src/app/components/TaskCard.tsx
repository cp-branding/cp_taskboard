import { Clock, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export type Priority = 'Hoch' | 'Mittel' | 'Niedrig';
export type Status = 'Offen' | 'In Arbeit' | 'Erledigt';
export type Category = 'Finanzen' | 'Projekte' | 'Neukundengewinnung' | 'Kurse' | 'Admin';

interface Task {
  id: string;
  category: Category;
  title: string;
  detail: string;
  priority: Priority;
  status: Status;
  timing: string;
}

interface TaskCardProps {
  task: Task;
  onStatusChange: (taskId: string, newStatus: Status) => void;
  onComplete: (taskId: string) => void;
}

const categoryColors = {
  Finanzen: { bg: '#E0F2FE', text: '#0369A1' },
  Projekte: { bg: '#F3E8FF', text: '#7C3AED' },
  Neukundengewinnung: { bg: '#FEF3C7', text: '#D97706' },
  Kurse: { bg: '#DCFCE7', text: '#16A34A' },
  Admin: { bg: '#FCE7F3', text: '#DB2777' },
};

const priorityColors = {
  Hoch: { bg: '#FEE2E2', text: '#E8715A' },
  Mittel: { bg: '#FEF3C7', text: '#F59E0B' },
  Niedrig: { bg: '#D1FAE5', text: '#10B981' },
};

const statuses: Status[] = ['Offen', 'In Arbeit', 'Erledigt'];

export function TaskCard({ task, onStatusChange, onComplete }: TaskCardProps) {
  const categoryColor = categoryColors[task.category];
  const priorityColor = priorityColors[task.priority];
  const [showDropdown, setShowDropdown] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleStatusChange = (newStatus: Status) => {
    if (newStatus === 'Erledigt' && task.status !== 'Erledigt') {
      setIsCompleting(true);
      setTimeout(() => {
        onStatusChange(task.id, newStatus);
        onComplete(task.id);
        setIsCompleting(false);
      }, 600);
    } else {
      onStatusChange(task.id, newStatus);
    }
    setShowDropdown(false);
  };

  return (
    <div
      className="rounded-[20px] p-7 transition-all duration-400 hover:-translate-y-1.5 cursor-pointer relative"
      style={{
        background: 'rgba(255, 255, 255, 0.75)',
        backdropFilter: 'blur(64px)',
        WebkitBackdropFilter: 'blur(64px)',
        boxShadow: '0 12px 48px -12px rgba(0,0,0,0.08), inset 0 2px 4px rgba(255,255,255,1)',
        border: '1px solid rgba(255, 255, 255, 0.8)',
        opacity: isCompleting ? 0 : 1,
        transform: isCompleting ? 'scale(0.95)' : 'scale(1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 24px 64px -16px rgba(0,0,0,0.12), inset 0 2px 4px rgba(255,255,255,1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 12px 48px -12px rgba(0,0,0,0.08), inset 0 2px 4px rgba(255,255,255,1)';
      }}
    >
      {/* Completion Animation Overlay */}
      {isCompleting && (
        <div 
          className="absolute inset-0 rounded-xl flex items-center justify-center"
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            backdropFilter: 'blur(4px)',
            zIndex: 10,
          }}
        >
          <div 
            className="text-4xl animate-bounce"
            style={{
              animation: 'checkmark 0.6s ease-in-out',
            }}
          >
            ✓
          </div>
        </div>
      )}

      {/* Header with Category Pill */}
      <div className="flex items-start justify-between mb-4">
        <span
          className="px-3.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider font-semibold"
          style={{
            fontFamily: 'Poppins, sans-serif',
            background: categoryColor.bg,
            color: categoryColor.text,
          }}
        >
          {task.category}
        </span>

        {/* Status Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowDropdown(!showDropdown);
            }}
            className="px-3.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5"
            style={{
              fontFamily: 'Poppins, sans-serif',
              background: 'transparent',
              color: '#9CA3AF',
              border: '1px solid rgba(156, 163, 175, 0.3)',
            }}
          >
            {task.status}
            <ChevronDown size={12} style={{ color: '#9CA3AF' }} />
          </button>

          {showDropdown && (
            <div
              className="absolute right-0 mt-3 rounded-[16px] overflow-hidden z-20"
              style={{
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(64px)',
                WebkitBackdropFilter: 'blur(64px)',
                boxShadow: '0 24px 64px -12px rgba(0,0,0,0.15), inset 0 2px 4px rgba(255,255,255,1)',
                border: '1px solid rgba(255, 255, 255, 0.8)',
                minWidth: '150px',
              }}
            >
              {statuses.map((status) => (
                <button
                  key={status}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStatusChange(status);
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-medium transition-all duration-200 hover:bg-white/50"
                  style={{
                    fontFamily: 'Poppins, sans-serif',
                    color: task.status === status ? '#E8715A' : '#1B2A4A',
                    background: task.status === status ? 'rgba(232, 113, 90, 0.1)' : 'transparent',
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Title and Detail */}
      <h3
        className="font-bold text-[20px] mb-3 tracking-tight"
        style={{
          fontFamily: 'Poppins, sans-serif',
          color: '#1B2A4A',
        }}
      >
        {task.title}
      </h3>
      <p
        className="text-[15px] mb-7 leading-relaxed"
        style={{
          fontFamily: 'Poppins, sans-serif',
          color: '#8A94A6',
        }}
      >
        {task.detail}
      </p>

      {/* Footer with Priority and Timing */}
      <div className="flex items-center justify-between mt-auto">
        <span
          className="px-3.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider font-semibold"
          style={{
            fontFamily: 'Poppins, sans-serif',
            background: priorityColor.bg,
            color: priorityColor.text,
          }}
        >
          {task.priority}
        </span>
        <div className="flex items-center gap-2">
          <Clock size={13} style={{ color: '#9CA3AF' }} />
          <span
            className="text-xs"
            style={{
              fontFamily: 'Poppins, sans-serif',
              color: '#9CA3AF',
            }}
          >
            {task.timing}
          </span>
        </div>
      </div>
    </div>
  );
}