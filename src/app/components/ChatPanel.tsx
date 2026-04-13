import { Send, ChevronRight, ChevronLeft } from 'lucide-react';
import { useState } from 'react';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  text: string;
  time: string;
}

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function ChatPanel({ messages, onSendMessage, isCollapsed, onToggleCollapse }: ChatPanelProps) {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className="h-screen fixed right-0 top-0 flex flex-col transition-all duration-500 ease-in-out"
      style={{
        width: isCollapsed ? '72px' : '320px',
        background: 'rgba(255, 255, 255, 0.75)',
        backdropFilter: 'blur(64px)',
        WebkitBackdropFilter: 'blur(64px)',
        boxShadow: '-16px 0 48px -12px rgba(0,0,0,0.06), inset 1px 0 0 rgba(255,255,255,0.9)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.6)',
      }}
    >
      {/* Collapse Button */}
      <button
        onClick={onToggleCollapse}
        className="absolute left-[-20px] top-10 w-[42px] h-[42px] rounded-[14px] flex items-center justify-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl z-10"
        style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(40px)',
          boxShadow: '0 12px 32px -8px rgba(0,0,0,0.15), inset 0 2px 4px rgba(255,255,255,1)',
          border: '1px solid rgba(255, 255, 255, 0.9)',
        }}
      >
        {isCollapsed ? (
          <ChevronLeft size={18} style={{ color: '#1B2A4A' }} />
        ) : (
          <ChevronRight size={18} style={{ color: '#1B2A4A' }} />
        )}
      </button>

      {!isCollapsed && (
        <>
          {/* Header */}
          <div className="p-9 border-b border-white/40">
            <div className="flex items-center gap-3">
              <h2
                className="font-bold text-[19px] tracking-tight"
                style={{
                  fontFamily: 'Poppins, sans-serif',
                  color: '#1B2A4A',
                }}
              >
                Assistant
              </h2>
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ 
                  background: '#E8715A',
                  boxShadow: '0 0 12px rgba(232, 113, 90, 0.6)',
                }}
              />
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-7 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[85%] px-5 py-4 text-[14px] leading-relaxed"
                  style={{
                    fontFamily: 'Poppins, sans-serif',
                    borderRadius: message.type === 'user' 
                      ? '14px 14px 4px 14px' 
                      : '14px 14px 14px 4px',
                    background: message.type === 'user' 
                      ? '#E8715A' 
                      : 'rgba(255, 255, 255, 0.95)',
                    color: message.type === 'user' ? '#FFFFFF' : '#1B2A4A',
                    backdropFilter: message.type === 'assistant' ? 'blur(64px)' : 'none',
                    WebkitBackdropFilter: message.type === 'assistant' ? 'blur(64px)' : 'none',
                    boxShadow: message.type === 'user' 
                      ? '0 12px 32px -8px rgba(232, 113, 90, 0.4)'
                      : '0 12px 32px -8px rgba(0,0,0,0.08), inset 0 2px 4px rgba(255,255,255,1)',
                    border: message.type === 'assistant' ? '1px solid rgba(255, 255, 255, 0.8)' : 'none',
                  }}
                >
                  {message.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input Field */}
          <div className="p-7 border-t border-white/40">
            <div
              className="flex items-center gap-3 px-5 py-4 rounded-[16px] transition-all duration-300 focus-within:shadow-lg focus-within:-translate-y-0.5"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(64px)',
                WebkitBackdropFilter: 'blur(64px)',
                boxShadow: '0 8px 32px -8px rgba(0,0,0,0.08), inset 0 2px 4px rgba(255,255,255,1)',
                border: '1px solid rgba(255, 255, 255, 0.8)',
              }}
            >
              <input
                type="text"
                placeholder="Nachricht eingeben..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="bg-transparent border-none outline-none text-[14px] flex-1 tracking-wide placeholder-gray-400"
                style={{
                  fontFamily: 'Poppins, sans-serif',
                  color: '#1B2A4A',
                }}
              />
              <button
                onClick={handleSend}
                className="w-10 h-10 rounded-[10px] flex items-center justify-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{ 
                  background: '#E8715A',
                  boxShadow: '0 8px 24px -6px rgba(232, 113, 90, 0.5)',
                }}
              >
                <Send size={18} style={{ color: '#FFFFFF', marginLeft: '2px' }} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}