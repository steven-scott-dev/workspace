import React, { useState, useEffect } from "react";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  // 👇 useEffect must be INSIDE the component
  useEffect(() => {
    const greet = () => {
      const greeting = {
        role: "assistant",
        text: "👋 Hi Clay! I’m SAGE. Ready to start brainstorming your next app idea?"
      };
      setMessages([greeting]);
    };
    greet();
  }, []);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const newMsgs = [...messages, { role: "user", text: input }];
    setMessages(newMsgs);
    setInput("");
    try {
      const res = await fetch("http://localhost:3001/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMsgs })
      });
      const data = await res.json();
      setMessages([...newMsgs, { role: "assistant", text: data.reply }]);
    } catch (e) {
      setMessages([...newMsgs, { role: "assistant", text: "Backend not responding." }]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-[#0A1F44]/90 text-center py-4 text-2xl font-bold shadow">
        LaunchBoard — AI Business Admin
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span
              className={`inline-block px-4 py-2 rounded-2xl ${
                m.role === "user"
                  ? "bg-cyan-400 text-[#0A1F44]"
                  : "bg-white/10 text-white"
              }`}
            >
              {m.text}
            </span>
          </div>
        ))}
      </div>

      <div className="flex p-3 bg-[#0A1F44]/70 backdrop-blur">
        <input
          className="flex-1 rounded-xl px-4 py-2 bg-white/10 border border-white/30 text-white placeholder-white/60 focus:outline-none"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          className="ml-2 bg-cyan-400 hover:bg-cyan-300 text-[#0A1F44] px-4 py-2 rounded-xl font-semibold"
        >
          Send
        </button>
      </div>
    </div>
  );
}
