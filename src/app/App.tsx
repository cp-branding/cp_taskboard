import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { FilterBar } from './components/FilterBar';
import { TaskCard, type Category, type Priority, type Status } from './components/TaskCard';
import { ChatPanel } from './components/ChatPanel';

interface Task {
  id: string;
  category: Category;
  title: string;
  detail: string;
  priority: Priority;
  status: Status;
  timing: string;
}

interface Message {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  time: string;
}

// Mock task data
const initialTasks: Task[] = [
  {
    id: '1',
    category: 'Finanzen',
    title: 'Q1 Budget Review',
    detail: 'Prepare financial reports for the first quarter',
    priority: 'Hoch',
    status: 'In Arbeit',
    timing: 'Heute, 14:00',
  },
  {
    id: '2',
    category: 'Projekte',
    title: 'Client Website Redesign',
    detail: 'Complete mockups and gather feedback',
    priority: 'Hoch',
    status: 'Offen',
    timing: 'Morgen',
  },
  {
    id: '3',
    category: 'Neukundengewinnung',
    title: 'Outreach Campaign',
    detail: 'Send follow-up emails to potential clients',
    priority: 'Mittel',
    status: 'Offen',
    timing: 'Diese Woche',
  },
  {
    id: '4',
    category: 'Kurse',
    title: 'Workshop: Advanced React',
    detail: 'Prepare slides and code examples',
    priority: 'Mittel',
    status: 'In Arbeit',
    timing: 'Freitag',
  },
  {
    id: '5',
    category: 'Admin',
    title: 'Update Team Documentation',
    detail: 'Review and update internal wiki pages',
    priority: 'Niedrig',
    status: 'Offen',
    timing: 'Nächste Woche',
  },
  {
    id: '6',
    category: 'Projekte',
    title: 'Mobile App Testing',
    detail: 'Conduct QA testing for iOS and Android versions',
    priority: 'Hoch',
    status: 'In Arbeit',
    timing: 'Heute, 16:00',
  },
  {
    id: '7',
    category: 'Finanzen',
    title: 'Invoice Processing',
    detail: 'Process and send client invoices for March',
    priority: 'Mittel',
    status: 'Offen',
    timing: 'Morgen',
  },
  {
    id: '8',
    category: 'Kurse',
    title: 'Video Tutorial Recording',
    detail: 'Record lesson 5: State Management',
    priority: 'Niedrig',
    status: 'Erledigt',
    timing: 'Gestern',
  },
  {
    id: '9',
    category: 'Admin',
    title: 'Schedule Team Meeting',
    detail: 'Coordinate availability for quarterly review',
    priority: 'Niedrig',
    status: 'Offen',
    timing: 'Diese Woche',
  },
  {
    id: '10',
    category: 'Neukundengewinnung',
    title: 'Proposal Draft',
    detail: 'Create proposal for enterprise client',
    priority: 'Hoch',
    status: 'Offen',
    timing: 'Heute, 18:00',
  },
  {
    id: '11',
    category: 'Projekte',
    title: 'Database Migration',
    detail: 'Migrate production database to new server',
    priority: 'Hoch',
    status: 'Erledigt',
    timing: 'Gestern',
  },
  {
    id: '12',
    category: 'Finanzen',
    title: 'Tax Documents',
    detail: 'Organize receipts and prepare for accountant',
    priority: 'Mittel',
    status: 'Erledigt',
    timing: 'Letzte Woche',
  },
];

// Mock chat messages
const initialMessages: Message[] = [
  {
    id: '1',
    type: 'assistant',
    text: 'Hallo! Wie kann ich dir heute helfen?',
    time: '10:00',
  },
  {
    id: '2',
    type: 'user',
    text: 'Zeige mir alle Aufgaben mit hoher Priorität',
    time: '10:01',
  },
  {
    id: '3',
    type: 'assistant',
    text: 'Du hast 5 Aufgaben mit hoher Priorität. Die dringendste ist "Q1 Budget Review" um 14:00 heute.',
    time: '10:01',
  },
  {
    id: '4',
    type: 'user',
    text: 'Danke! Erinnere mich bitte daran.',
    time: '10:02',
  },
  {
    id: '5',
    type: 'assistant',
    text: 'Gerne! Ich erinnere dich um 13:45 an die Q1 Budget Review.',
    time: '10:02',
  },
];

export default function App() {
  const [activeFilter, setActiveFilter] = useState('Alle');
  const [activeStatusFilter, setActiveStatusFilter] = useState<Status | 'Alle'>('Alle');
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = activeFilter === 'Alle' || task.category === activeFilter;
    const matchesStatusFilter = activeStatusFilter === 'Alle' || task.status === activeStatusFilter;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.detail.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesStatusFilter && matchesSearch;
  });

  const handleSendMessage = (text: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      text,
      time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([...messages, newMessage]);

    // Simulate assistant response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        text: 'Verstanden! Ich kümmere mich darum.',
        time: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 1000);
  };

  const handleStatusChange = (taskId: string, newStatus: Status) => {
    setTasks(tasks.map((task) => 
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  const handleTaskComplete = (taskId: string) => {
    // Optional: Add any additional logic when task is completed
    console.log('Task completed:', taskId);
  };

  return (
    <div 
      className="min-h-screen relative"
      style={{ 
        background: '#F5F3F0',
        fontFamily: 'Poppins, sans-serif',
      }}
    >
      {/* Background Coral Blobs - Multiple layers for depth */}
      <div
        className="fixed top-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: '#E8715A',
          opacity: 0.16,
          filter: 'blur(160px)',
        }}
      />
      <div
        className="fixed top-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: '#E8715A',
          opacity: 0.12,
          filter: 'blur(120px)',
        }}
      />
      <div
        className="fixed bottom-[100px] left-[-150px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: '#E8715A',
          opacity: 0.10,
          filter: 'blur(140px)',
        }}
      />

      {/* Sidebar */}
      <Sidebar 
        activeStatusFilter={activeStatusFilter} 
        onStatusFilterChange={setActiveStatusFilter} 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main Content Area */}
      <div className="ml-[72px] min-h-screen px-20 py-16 transition-all duration-500"
        style={{
          marginRight: isChatCollapsed ? '72px' : '320px',
        }}
      >
        {/* Header */}
        <div className="mb-14">
          <h1
            className="text-[40px] font-bold mb-4 tracking-tight"
            style={{
              fontFamily: 'Poppins, sans-serif',
              color: '#1B2A4A',
            }}
          >
            CP Task Board
          </h1>
          <p
            className="text-[17px] leading-relaxed"
            style={{
              fontFamily: 'Poppins, sans-serif',
              color: '#8A94A6',
            }}
          >
            Verwalte deine Aufgaben effizient und behalte den Überblick
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mb-12">
          <FilterBar
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
          />
        </div>

        {/* Task Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredTasks.map((task) => (
            <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} onTaskComplete={handleTaskComplete} />
          ))}
        </div>

        {/* Empty State */}
        {filteredTasks.length === 0 && (
          <div className="text-center py-20">
            <p
              className="text-lg"
              style={{
                fontFamily: 'Poppins, sans-serif',
                color: '#9CA3AF',
              }}
            >
              Keine Aufgaben gefunden
            </p>
          </div>
        )}
      </div>

      {/* Chat Panel */}
      <ChatPanel messages={messages} onSendMessage={handleSendMessage} isCollapsed={isChatCollapsed} onToggleCollapse={setIsChatCollapsed} />
    </div>
  );
}