import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './AdaptiveChatPanel.css';

function AdaptiveChatPanel({ userId, problemId, code, language, sessionId, cognitiveProfile, onMessageSent }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial welcome message - wait for cognitiveProfile to load
  useEffect(() => {
    if (messages.length === 0 && cognitiveProfile) {
      // Handle both masteryScore (0-1) or mastery (0-1) - both need conversion to percentage
      const masteryValue = cognitiveProfile.masteryScore || cognitiveProfile.mastery || 0.3;
      const masteryPercent = Math.round(masteryValue * 100);
      
      setMessages([{
        role: 'assistant',
        content: `👋 Hi! I'm your AI coding tutor. I can help you with this problem!\n\nAsk me anything:\n• "How do I start?"\n• "What's the best approach?"\n• "Can you explain this concept?"\n• "Why is my code failing?"\n\nI'll adapt my responses to your skill level (Mastery: ${masteryPercent}%)`,
        timestamp: new Date()
      }]);
    }
  }, [cognitiveProfile]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    if (onMessageSent) onMessageSent();

    try {
      const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      
      // Send conversation history for context
      const response = await axios.post(`${apiBase}/api/adaptive/chat`, {
        userId,
        problemId,
        code,
        language,
        sessionId,
        message: userMessage.content,
        conversationHistory: messages.map(m => ({
          role: m.role,
          content: m.content
        }))
      });

      const aiMessage = {
        role: 'assistant',
        content: response.data.response,
        hintLevel: response.data.hintLevel,
        estimatedHelpfulness: response.data.estimatedHelpfulness,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        content: '❌ Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: `Chat cleared! How can I help you with this problem?`,
      timestamp: new Date()
    }]);
  };

  const quickQuestions = [
    "How do I approach this problem?",
    "What data structure should I use?",
    "Can you explain the algorithm?",
    "Why is my code not working?",
    "Show me a hint"
  ];

  const askQuickQuestion = (question) => {
    setInput(question);
    setTimeout(() => sendMessage(), 100);
  };

  if (isMinimized) {
    return (
      <div className="chat-minimized" onClick={() => setIsMinimized(false)}>
        <span className="chat-minimize-icon">💬</span>
        <span className="chat-minimize-text">AI Tutor ({messages.length} messages)</span>
      </div>
    );
  }

  return (
    <div className="adaptive-chat-panel">
      <div className="chat-header">
        <div className="chat-header-left">
          <span className="chat-icon">🧚</span>
          <div>
            <h4>AI Coding Tutor</h4>
            <p className="chat-status">
              {cognitiveProfile && (
                <span>Mastery: {Math.round((cognitiveProfile.masteryScore || cognitiveProfile.mastery || 0.3) * 100)}% • 
                {(cognitiveProfile.struggleIndex || cognitiveProfile.struggle) > 0.5 ? ' 🆘 Struggling' : ' ✨ Flowing'}</span>
              )}
            </p>
          </div>
        </div>
        <div className="chat-header-actions">
          <button onClick={clearChat} className="chat-clear-btn" title="Clear chat">
            🗑️
          </button>
          <button onClick={() => setIsMinimized(true)} className="chat-minimize-btn" title="Minimize">
            ➖
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} className={`chat-message ${message.role}`}>
            <div className="message-avatar">
              {message.role === 'user' ? '👤' : '🧚'}
            </div>
            <div className="message-content">
              <div className="message-text">{message.content}</div>
              {message.hintLevel && (
                <div className="message-meta">
                  Level {message.hintLevel} • Helpfulness: {message.estimatedHelpfulness}%
                </div>
              )}
              <div className="message-time">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="chat-message assistant">
            <div className="message-avatar">🧚</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {messages.length <= 2 && (
        <div className="quick-questions">
          <div className="quick-questions-label">Quick questions:</div>
          <div className="quick-questions-grid">
            {quickQuestions.map((q, i) => (
              <button 
                key={i} 
                onClick={() => askQuickQuestion(q)}
                className="quick-question-btn"
                disabled={isLoading}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="chat-input-container">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me anything about this problem..."
          className="chat-input"
          rows="2"
          disabled={isLoading}
        />
        <button 
          onClick={sendMessage}
          disabled={!input.trim() || isLoading}
          className="chat-send-btn"
        >
          {isLoading ? '⏳' : '🚀'}
        </button>
      </div>

      <div className="chat-footer">
        <span className="chat-hint">💡 Press Enter to send, Shift+Enter for new line</span>
      </div>
    </div>
  );
}

export default AdaptiveChatPanel;

