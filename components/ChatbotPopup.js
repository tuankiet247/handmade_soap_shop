"use client";
import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";

export default function ChatbotPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi 👋! How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input;
    const userMsg = { sender: "user", text };
    setMessages([...messages, userMsg]);
    setInput("");

    try {
      if (image) {
        const form = new FormData();
        form.append("image", image);
        form.append("prompt", text);
        const res = await fetch("/api/chat/image", { method: "POST", body: form });
        const data = await res.json();
        const replyText = data?.reply || data?.error || "Sorry, I couldn't respond.";
        setMessages((prev) => [...prev, { sender: "bot", text: replyText }]);
        setImage(null);
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });
        const data = await res.json();
        const replyText = data?.reply || data?.error || "Sorry, I couldn't respond.";
        setMessages((prev) => [...prev, { sender: "bot", text: replyText }]);
      }
    } catch (e) {
      setMessages((prev) => [...prev, { sender: "bot", text: "Chat service unavailable." }]);
    }
  };

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 bg-amber-500 text-white p-4 rounded-full shadow-lg hover:bg-amber-600 transition"
        >
          <MessageCircle size={24} />
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 w-80 bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-amber-500 text-white p-3 flex justify-between items-center">
            <span>AI Chatbot</span>
            <button onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 p-3 space-y-2 overflow-y-auto max-h-80">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-2 rounded-lg max-w-[80%] ${
                  msg.sender === "bot"
                    ? "bg-amber-100 text-gray-800 self-start"
                    : "bg-amber-500 text-white self-end ml-auto"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <div className="p-3 border-t flex gap-2 items-center">
            <label className="cursor-pointer text-sm text-amber-700 hover:underline">
              Upload photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setImage(e.target.files?.[0] || null)} />
            </label>
            {image && <span className="text-xs text-gray-500">{image.name}</span>}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none"
            />
            <button
              onClick={handleSend}
              className="bg-amber-500 text-white px-3 py-2 rounded-lg hover:bg-amber-600"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
