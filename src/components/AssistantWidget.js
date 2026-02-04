import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import styles from '../styles/ui.module.css';
import { assistantAPI } from '../services/assistantService';

const initialMessage = {
  role: 'assistant',
  content: 'Hi! I can guide you through features like portfolio, stocks, and settings. Ask me anything.',
};

function AssistantWidget() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([initialMessage]);
  const [isLoading, setIsLoading] = useState(false);

  const page = useMemo(() => location.pathname, [location.pathname]);

  const handleToggle = () => setIsOpen((prev) => !prev);

  const handleSend = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const trimmedHistory = nextMessages.slice(-10).map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await assistantAPI.chat(trimmed, page, trimmedHistory);
      const reply = response?.data?.reply || 'Sorry, I could not generate a response.';
      const suggestions = response?.data?.suggestions || [];
      const assistantReply = {
        role: 'assistant',
        content: reply,
        suggestions,
      };
      setMessages((prev) => [...prev, assistantReply]);
    } catch (error) {
      try {
        const trimmedHistory = nextMessages.slice(-10).map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));
        const retryResponse = await assistantAPI.chat(trimmed, page, trimmedHistory);
        const reply = retryResponse?.data?.reply || 'Sorry, I could not generate a response.';
        const suggestions = retryResponse?.data?.suggestions || [];
        const assistantReply = {
          role: 'assistant',
          content: reply,
          suggestions,
        };
        setMessages((prev) => [...prev, assistantReply]);
      } catch (retryError) {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'I had trouble reaching the assistant service. Please try again.' },
        ]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSend(input);
  };

  return (
    <div className={styles.assistantShell}>
      {isOpen && (
        <div className={styles.assistantPanel}>
          <div className={styles.assistantHeader}>
            <div>
              <div className={styles.assistantTitle}>AI Guide</div>
              <div className={styles.assistantSubtitle}>Ask about any feature</div>
            </div>
            <button className={styles.assistantClose} onClick={handleToggle} aria-label="Close assistant">
              ×
            </button>
          </div>

          <div className={styles.assistantMessages}>
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={
                  message.role === 'user'
                    ? styles.assistantUserMessage
                    : styles.assistantBotMessage
                }
              >
                <div className={styles.assistantBubble}>{message.content}</div>
                {message.suggestions?.length > 0 && (
                  <div className={styles.assistantSuggestions}>
                    {message.suggestions.map((suggestion) => (
                      <button
                        type="button"
                        key={suggestion}
                        className={styles.assistantSuggestion}
                        onClick={() => handleSend(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className={styles.assistantBotMessage}>
                <div className={styles.assistantBubble}>Thinking…</div>
              </div>
            )}
          </div>

          <form className={styles.assistantInputArea} onSubmit={handleSubmit}>
            <input
              className={styles.assistantInput}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask me about features or how to…"
              aria-label="Assistant message"
            />
            <button className={styles.assistantSend} type="submit" disabled={isLoading}>
              Send
            </button>
          </form>
        </div>
      )}

      <button className={styles.assistantFab} onClick={handleToggle} aria-label="Open assistant">
        {isOpen ? '–' : 'AI'}
      </button>
    </div>
  );
}

export default AssistantWidget;
