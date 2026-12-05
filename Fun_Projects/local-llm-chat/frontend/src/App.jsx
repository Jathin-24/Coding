import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8000";

function App() {
  const [models, setModels] = useState([]);
  const [model, setModel] = useState("gpt2");
  const [sessionId] = useState(() => crypto.randomUUID());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE}/models`).then(res => {
      setModels(res.data.models);
      setModel(res.data.models[0]);
    });
  }, []);

  async function sendMessage() {
    if (!input.trim()) return;
    setLoading(true);
    setMessages([...messages, { role: "user", content: input }]);

    const res = await axios.post(`${API_BASE}/chat`, {
      session_id: sessionId,
      model,
      message: input,
      max_new_tokens: 64,
      temperature: 0.7,
      top_p: 0.9,
      stream: false
    });

    setMessages([...messages, { role: "user", content: input }, { role: "assistant", content: res.data.response }]);
    setInput("");
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 600, margin: "auto", padding: 20 }}>
      <h2>Local LLM Chat</h2>
      <select value={model} onChange={e => setModel(e.target.value)}>
        {models.map(m => <option key={m} value={m}>{m}</option>)}
      </select>
      <div style={{ border: "1px solid #ccc", padding: 10, height: 400, overflowY: "auto", marginTop: 10 }}>
        {messages.map((m, i) => (
          <p key={i}><b>{m.role}:</b> {m.content}</p>
        ))}
      </div>
      <input value={input} onChange={e => setInput(e.target.value)} style={{ width: "80%" }} />
      <button onClick={sendMessage} disabled={loading}>Send</button>
    </div>
  );
}

export default App;