import { useState } from "react";
import {
  Brain,
  Send,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  RotateCcw,
} from "lucide-react";
import { studentMarks, ploSummary, courseInfo } from "../data/sampleData";

const GROQ_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const calculateAttainment = (marks, weights) => {
  const ctPct = (marks.ct.obtained / marks.ct.total) * 100;
  const midPct = (marks.mid.obtained / marks.mid.total) * 100;
  const finalPct = (marks.final.obtained / marks.final.total) * 100;
  return (
    Math.round(
      (ctPct * weights.ct + midPct * weights.mid + finalPct * weights.final) *
        10,
    ) / 10
  );
};

const buildContext = () => {
  const courseAttainments = studentMarks.map((course) => ({
    course: course.courseName,
    clos: course.clos.map((clo) => ({
      id: clo.cloId,
      title: clo.title,
      attainment: calculateAttainment(clo.marks, courseInfo.weights),
    })),
  }));

  const lowPlos = ploSummary.filter(
    (p) => p.attainment < courseInfo.threshold.good,
  );
  const criticalPlos = ploSummary.filter(
    (p) => p.attainment < courseInfo.threshold.warning,
  );

  return `
You are an OBE (Outcome-Based Education) analytics expert for Daffodil International University, Department of CSE.

Current Semester: Spring 2025
Assessment Weights: CT 20%, Mid-term 30%, Final 50%
Attainment Thresholds: Good >= 70%, Warning 60-70%, Needs Attention < 60%

PLO ATTAINMENT SUMMARY:
${ploSummary.map((p) => `- ${p.plo} (${p.title}): ${p.attainment}% — ${p.attainment >= 70 ? "Good" : p.attainment >= 60 ? "Warning" : "Needs Attention"}`).join("\n")}

CLO ATTAINMENT BY COURSE:
${courseAttainments
  .map(
    (c) => `
${c.course}:
${c.clos.map((cl) => `  - ${cl.id} "${cl.title}": ${cl.attainment}% — ${cl.attainment >= 70 ? "Good" : cl.attainment >= 60 ? "Warning" : "Needs Attention"}`).join("\n")}`,
  )
  .join("\n")}

LOW PERFORMING PLOs (below 70%): ${lowPlos.map((p) => `${p.plo} ${p.attainment}%`).join(", ") || "None"}
CRITICAL PLOs (below 60%): ${criticalPlos.map((p) => `${p.plo} ${p.attainment}%`).join(", ") || "None"}

Answer questions about this OBE data clearly and helpfully. 
Always provide:
1. A direct answer to the question
2. Root cause analysis if relevant
3. Exactly 3 specific actionable recommendations
4. Reference Bloom's Taxonomy levels where appropriate
Keep responses concise and practical for faculty and IQAC members.
  `.trim();
};

const exampleQuestions = [
  "Why is PLO3 (Design Solutions) performing poorly?",
  "Which CLOs need immediate attention?",
  "How can we improve PLO5 attainment?",
  "What assessment changes would help weak PLOs?",
  "Give me an overall program health summary",
];

const MessageBubble = ({ msg }) => {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "16px",
        gap: "10px",
        alignItems: "flex-start",
      }}
    >
      {!isUser && (
        <div
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #0F3460, #1A56A0)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            marginTop: "2px",
          }}
        >
          <Brain size={16} color="white" />
        </div>
      )}
      <div
        style={{
          maxWidth: "75%",
          padding: "12px 16px",
          borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
          background: isUser
            ? "linear-gradient(135deg, #1A56A0, #0F3460)"
            : "white",
          color: isUser ? "white" : "#1E293B",
          fontSize: "14px",
          lineHeight: "1.6",
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          border: isUser ? "none" : "1px solid #E2E8F0",
          whiteSpace: "pre-wrap",
        }}
      >
        {msg.content}
      </div>
      {isUser && (
        <div
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            background: "#E2E8F0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            marginTop: "2px",
            fontSize: "14px",
            fontWeight: "700",
            color: "#475569",
          }}
        >
          F
        </div>
      )}
    </div>
  );
};

const AIInsight = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hello! I'm your OBE Analytics Assistant for DIU CSE Department 👋

I have full access to this semester's CLO and PLO attainment data. I can help you:
- Identify weak performing outcomes
- Understand root causes of low attainment
- Get actionable recommendations for improvement
- Plan assessment strategies aligned with Bloom's Taxonomy

Try one of the example questions below or ask me anything about your OBE data!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text) => {
    const question = text || input.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: buildContext() },
              { role: "user", content: question },
            ],
            temperature: 0.7,
            max_tokens: 1024,
          }),
        },
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || "API error");
      }

      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content;
      if (!reply) throw new Error("Empty response");

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      console.error("Groq error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ Error: ${err.message}. Please check your API key.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content:
          "Chat cleared! Ask me anything about your OBE attainment data.",
      },
    ]);
  };

  const critical = ploSummary.filter((p) => p.attainment < 60);
  const warning = ploSummary.filter(
    (p) => p.attainment >= 60 && p.attainment < 70,
  );
  const good = ploSummary.filter((p) => p.attainment >= 70);

  return (
    <div
      style={{
        padding: "24px",
        display: "grid",
        gridTemplateColumns: "1fr 360px",
        gap: "20px",
        height: "calc(100vh - 104px)",
      }}
    >
      {/* Left: Chat */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          background: "#F8FAFC",
          borderRadius: "16px",
          border: "1px solid #E2E8F0",
          overflow: "hidden",
        }}
      >
        {/* Chat Header */}
        <div
          style={{
            padding: "16px 20px",
            background: "linear-gradient(135deg, #0F3460, #1A56A0)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Brain size={20} color="#93C5FD" />
            <div>
              <div
                style={{ color: "white", fontWeight: "700", fontSize: "15px" }}
              >
                OBE AI Assistant
              </div>
              <div style={{ color: "#93C5FD", fontSize: "11px" }}>
                Powered by Groq · Llama 3.3
              </div>
            </div>
          </div>
          <button
            onClick={clearChat}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              borderRadius: "8px",
              padding: "6px 12px",
              color: "white",
              cursor: "pointer",
              fontSize: "12px",
              display: "flex",
              alignItems: "center",
              gap: "5px",
            }}
          >
            <RotateCcw size={12} /> Clear
          </button>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {messages.map((msg, i) => (
            <MessageBubble key={i} msg={msg} />
          ))}
          {loading && (
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <div
                style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #0F3460, #1A56A0)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Brain size={16} color="white" />
              </div>
              <div
                style={{
                  padding: "12px 18px",
                  background: "white",
                  borderRadius: "16px",
                  border: "1px solid #E2E8F0",
                  display: "flex",
                  gap: "5px",
                  alignItems: "center",
                }}
              >
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "50%",
                      background: "#1A56A0",
                      animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Example Questions */}
        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid #E2E8F0",
            background: "white",
          }}
        >
          <p
            style={{
              fontSize: "11px",
              color: "#94A3B8",
              fontWeight: "600",
              marginBottom: "8px",
            }}
          >
            EXAMPLE QUESTIONS
          </p>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {exampleQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                disabled={loading}
                style={{
                  padding: "5px 10px",
                  borderRadius: "6px",
                  border: "1px solid #E2E8F0",
                  background: "#F8FAFC",
                  color: "#475569",
                  cursor: "pointer",
                  fontSize: "11px",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#EFF6FF";
                  e.currentTarget.style.borderColor = "#93C5FD";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#F8FAFC";
                  e.currentTarget.style.borderColor = "#E2E8F0";
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div
          style={{
            padding: "16px 20px",
            borderTop: "1px solid #E2E8F0",
            background: "white",
            display: "flex",
            gap: "10px",
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder="Ask about CLO/PLO attainment, gaps, recommendations..."
            disabled={loading}
            style={{
              flex: 1,
              padding: "10px 16px",
              borderRadius: "10px",
              border: "2px solid #E2E8F0",
              fontSize: "14px",
              outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#1A56A0")}
            onBlur={(e) => (e.target.style.borderColor = "#E2E8F0")}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{
              padding: "10px 18px",
              borderRadius: "10px",
              border: "none",
              background:
                loading || !input.trim()
                  ? "#E2E8F0"
                  : "linear-gradient(135deg, #1A56A0, #0F3460)",
              color: loading || !input.trim() ? "#94A3B8" : "white",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: "600",
              fontSize: "14px",
              transition: "all 0.2s",
            }}
          >
            <Send size={16} /> Send
          </button>
        </div>
      </div>

      {/* Right: PLO Status Panel */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            border: "1px solid #E2E8F0",
            padding: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "16px",
            }}
          >
            <TrendingUp size={18} color="#1A56A0" />
            <h3
              style={{
                margin: 0,
                fontSize: "15px",
                fontWeight: "700",
                color: "#0F3460",
              }}
            >
              PLO Attainment Status
            </h3>
          </div>
          {ploSummary.map((plo) => {
            const status =
              plo.attainment >= 70
                ? { color: "#16A34A", bg: "#DCFCE7" }
                : plo.attainment >= 60
                  ? { color: "#D97706", bg: "#FEF3C7" }
                  : { color: "#DC2626", bg: "#FEE2E2" };
            return (
              <div key={plo.plo} style={{ marginBottom: "12px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "4px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#1E293B",
                    }}
                  >
                    {plo.plo}
                  </span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "700",
                      color: status.color,
                    }}
                  >
                    {plo.attainment}%
                  </span>
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: "#64748B",
                    marginBottom: "5px",
                  }}
                >
                  {plo.title}
                </div>
                <div
                  style={{
                    background: "#F1F5F9",
                    borderRadius: "999px",
                    height: "8px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      borderRadius: "999px",
                      width: `${plo.attainment}%`,
                      background: status.color,
                      transition: "width 0.8s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            border: "1px solid #E2E8F0",
            padding: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "14px",
            }}
          >
            <Lightbulb size={18} color="#D97706" />
            <h3
              style={{
                margin: 0,
                fontSize: "15px",
                fontWeight: "700",
                color: "#0F3460",
              }}
            >
              Quick Summary
            </h3>
          </div>
          {[
            {
              label: "PLOs on Track",
              value: good.length,
              color: "#16A34A",
              bg: "#DCFCE7",
            },
            {
              label: "PLOs Need Warning",
              value: warning.length,
              color: "#D97706",
              bg: "#FEF3C7",
            },
            {
              label: "Critical PLOs",
              value: critical.length,
              color: "#DC2626",
              bg: "#FEE2E2",
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
                padding: "10px 14px",
                borderRadius: "10px",
                background: item.bg,
              }}
            >
              <span
                style={{
                  fontSize: "13px",
                  color: "#475569",
                  fontWeight: "500",
                }}
              >
                {item.label}
              </span>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: "800",
                  color: item.color,
                }}
              >
                {item.value}
              </span>
            </div>
          ))}
          <div
            style={{
              marginTop: "10px",
              padding: "12px",
              background: "#FEF3C7",
              borderRadius: "10px",
              display: "flex",
              gap: "8px",
            }}
          >
            <AlertTriangle
              size={16}
              color="#D97706"
              style={{ flexShrink: 0, marginTop: "1px" }}
            />
            <p
              style={{
                fontSize: "12px",
                color: "#92400E",
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              PLO3 and PLO5 are critically low. Ask the AI assistant for
              targeted improvement strategies.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
      `}</style>
    </div>
  );
};

export default AIInsight;
