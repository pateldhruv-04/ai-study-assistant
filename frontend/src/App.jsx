
import { useState } from "react";
import {
  MessageCircle,
  FileText,
  Brain,
  GraduationCap,
  Send,
  Plus,
  Menu
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";

const formatAIText = (text) => {
  return text
    .replace(/&#x20;/gi, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\\([\\`*_{}\[\]()#+\-.!>|~])/g, "$1");
};

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Something went wrong");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply }
      ]);

    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Error: " + error.message }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <MessageCircle />,
      title: "Ask anything",
      description: "Get answers to your study questions."
    },
    {
      icon: <FileText />,
      title: "Summarize notes",
      description: "Convert lengthy notes into summaries."
    },
    {
      icon: <Brain />,
      title: "Generate quizzes",
      description: "Test your knowledge with AI quizzes."
    },
    {
      icon: <GraduationCap />,
      title: "Interview preparation",
      description: "Practice technical interview questions."
    }
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <Brain size={28} />
          <h2>StudyAI</h2>
        </div>

        <button
          className="new-chat"
          onClick={() => setMessages([])}
        >
          <Plus size={18} />
          New Chat
        </button>

        <div className="nav-links">
          <p className="nav-heading">WORKSPACE</p>

          <button className="nav-item active">
            <MessageCircle size={19} />
            AI Chat
          </button>

          <button className="nav-item">
            <FileText size={19} />
            Summarizer
          </button>

          <button className="nav-item">
            <Brain size={19} />
            Quiz Generator
          </button>

          <button className="nav-item">
            <GraduationCap size={19} />
            Interview Prep
          </button>
        </div>

        <div className="sidebar-bottom">
          <p>AI Study Assistant</p>
          <span>Learn smarter, not harder.</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-btn">
            <Menu />
          </button>

          <h3>AI Study Assistant</h3>

          <div className="status">
            <span></span>
            AI Online
          </div>
        </header>

        {messages.length === 0 ? (
          <section className="welcome">
            <div className="welcome-icon">
              <Brain size={35} />
            </div>

            <h1>What would you like to learn today?</h1>

            <p>
              Your personal AI study assistant is ready to help you
              understand, learn and grow.
            </p>

            <div className="feature-grid">
              {features.map((feature, index) => (
                <div className="feature-card" key={index}>
                  <div className="feature-icon">
                    {feature.icon}
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="messages">
            {messages.map((msg, index) => (
              <div
                className={`message ${msg.role}`}
                key={index}
              >
                <strong>
                  {msg.role === "user" ? "You" : "StudyAI"}
                </strong>

                {msg.role === "assistant" ? (
  <div className="markdown-content">
    <ReactMarkdown remarkPlugins={[remarkGfm]}>
      {formatAIText(msg.text)}
    </ReactMarkdown>
  </div>
) : (
  <p>{msg.text}</p>
)}
              </div>
            ))}

            {loading && (
              <div className="message assistant">
                <strong>StudyAI</strong>
                <p>Thinking...</p>
              </div>
            )}
          </section>
        )}

        <div className="chat-input">
          <input
            type="text"
            placeholder="Ask anything about your studies..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />

          <button
            className="send-btn"
            onClick={sendMessage}
            disabled={!message.trim() || loading}
          >
            <Send size={19} />
          </button>
        </div>

        <p className="footer-text">
          AI can make mistakes. Verify important information.
        </p>
      </main>
    </div>
  );
}

export default App;
