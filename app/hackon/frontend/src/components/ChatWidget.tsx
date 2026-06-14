import React, { useState, useRef, useEffect } from 'react';
import './ChatWidget.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

/**
 * ChatWidget renders as a floating overlay panel (bottom-right corner)
 * on the commerce UI without obstructing product browsing.
 *
 * Validates: Requirement 1.1
 */
export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');

    // TODO: Wire to WebSocket in task 12.2
    // For now, simulate a placeholder assistant response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        role: 'assistant',
        content: 'I received your message. WebSocket integration coming soon!',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Chat overlay panel */}
      {isOpen && (
        <div className="chat-widget-overlay" role="dialog" aria-label="Chat with KiranaAI">
          {/* Header */}
          <div className="chat-widget-header">
            <span className="chat-widget-title">KiranaAI</span>
            <button
              className="chat-widget-close-btn"
              onClick={handleToggle}
              aria-label="Close chat"
              type="button"
            >
              ✕
            </button>
          </div>

          {/* Message list */}
          <div className="chat-widget-messages" role="log" aria-live="polite">
            {messages.length === 0 && (
              <div className="chat-widget-empty">
                <p>Hi! I'm your KiranaAI shopping assistant.</p>
                <p>How can I help you today?</p>
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-widget-message chat-widget-message--${msg.role}`}
              >
                <div className="chat-widget-message-content">{msg.content}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="chat-widget-input-area">
            <input
              ref={inputRef}
              type="text"
              className="chat-widget-input"
              placeholder="Type a message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Message input"
            />
            <button
              className="chat-widget-send-btn"
              onClick={handleSend}
              disabled={!inputValue.trim()}
              aria-label="Send message"
              type="button"
            >
              ➤
            </button>
          </div>
        </div>
      )}

      {/* Floating Action Button (FAB) toggle */}
      <button
        className="chat-widget-fab"
        onClick={handleToggle}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        type="button"
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </>
  );
}

export default ChatWidget;
