import { useState } from "react";
import { cloploMapping } from "../data/sampleData";

const strengthConfig = {
  0: { label: "None", bg: "#F1F5F9", color: "#94A3B8", border: "#E2E8F0" },
  1: { label: "Low", bg: "#FEF9C3", color: "#854D0E", border: "#FDE047" },
  2: { label: "Medium", bg: "#DBEAFE", color: "#1E40AF", border: "#93C5FD" },
  3: { label: "High", bg: "#DCFCE7", color: "#166534", border: "#86EFAC" },
};

const HeatMap = () => {
  const [selectedCourse, setSelectedCourse] = useState(0);
  const [hoveredCell, setHoveredCell] = useState(null);

  const course = cloploMapping.courses[selectedCourse];
  const mapping = cloploMapping.mapping[selectedCourse];
  const plos = cloploMapping.plos;

  return (
    <div style={{ padding: "24px" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{
            fontSize: "22px",
            fontWeight: "700",
            color: "#0F3460",
            margin: 0,
          }}
        >
          CLO–PLO Mapping Matrix
        </h2>
        <p style={{ color: "#64748B", marginTop: "4px", fontSize: "14px" }}>
          Alignment strength between Course Learning Outcomes and Program
          Learning Outcomes
        </p>
      </div>

      {/* Course Selector */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "28px",
          flexWrap: "wrap",
        }}
      >
        {cloploMapping.courses.map((c, i) => (
          <button
            key={c.id}
            onClick={() => setSelectedCourse(i)}
            style={{
              padding: "8px 18px",
              borderRadius: "8px",
              border:
                selectedCourse === i
                  ? "2px solid #1A56A0"
                  : "2px solid #E2E8F0",
              background: selectedCourse === i ? "#1A56A0" : "white",
              color: selectedCourse === i ? "white" : "#475569",
              fontWeight: selectedCourse === i ? "600" : "400",
              cursor: "pointer",
              fontSize: "13px",
              transition: "all 0.2s",
            }}
          >
            <span style={{ opacity: 0.8, marginRight: "6px" }}>{c.id}</span>
            {c.name}
          </button>
        ))}
      </div>

      {/* Matrix Table */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          overflow: "hidden",
          border: "1px solid #E2E8F0",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#0F3460" }}>
              <th
                style={{
                  padding: "16px 20px",
                  textAlign: "left",
                  color: "white",
                  fontWeight: "600",
                  fontSize: "13px",
                  width: "260px",
                }}
              >
                CLO / PLO
              </th>
              {plos.map((plo) => (
                <th
                  key={plo.id}
                  style={{
                    padding: "12px 8px",
                    textAlign: "center",
                    color: "white",
                    fontWeight: "600",
                    fontSize: "12px",
                    minWidth: "100px",
                  }}
                >
                  <div style={{ color: "#93C5FD", fontSize: "11px" }}>
                    {plo.id}
                  </div>
                  <div
                    style={{ fontSize: "11px", opacity: 0.9, marginTop: "2px" }}
                  >
                    {plo.title}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {course.clos.map((clo, cloIdx) => (
              <tr
                key={clo.id}
                style={{
                  background: cloIdx % 2 === 0 ? "white" : "#F8FAFC",
                  transition: "background 0.15s",
                }}
              >
                {/* CLO Label */}
                <td
                  style={{
                    padding: "14px 20px",
                    borderBottom: "1px solid #F1F5F9",
                  }}
                >
                  <div
                    style={{
                      fontWeight: "600",
                      color: "#1E293B",
                      fontSize: "13px",
                    }}
                  >
                    {clo.id}
                  </div>
                  <div
                    style={{
                      color: "#64748B",
                      fontSize: "12px",
                      marginTop: "2px",
                    }}
                  >
                    {clo.title}
                  </div>
                  <span
                    style={{
                      display: "inline-block",
                      marginTop: "4px",
                      padding: "2px 8px",
                      borderRadius: "4px",
                      background: "#EDE9FE",
                      color: "#5B21B6",
                      fontSize: "10px",
                      fontWeight: "600",
                    }}
                  >
                    {clo.blooms}
                  </span>
                </td>

                {/* Mapping Cells */}
                {plos.map((plo, ploIdx) => {
                  const strength = mapping[cloIdx][ploIdx];
                  const config = strengthConfig[strength];
                  const isHovered =
                    hoveredCell?.clo === cloIdx && hoveredCell?.plo === ploIdx;

                  return (
                    <td
                      key={plo.id}
                      style={{
                        padding: "10px 8px",
                        textAlign: "center",
                        borderBottom: "1px solid #F1F5F9",
                        cursor: strength > 0 ? "pointer" : "default",
                      }}
                      onMouseEnter={() =>
                        setHoveredCell({ clo: cloIdx, plo: ploIdx })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "72px",
                          height: "52px",
                          borderRadius: "10px",
                          background:
                            isHovered && strength > 0 ? config.bg : config.bg,
                          border: `2px solid ${isHovered ? config.border : "transparent"}`,
                          transform:
                            isHovered && strength > 0
                              ? "scale(1.08)"
                              : "scale(1)",
                          transition: "all 0.2s",
                          boxShadow:
                            isHovered && strength > 0
                              ? "0 4px 12px rgba(0,0,0,0.12)"
                              : "none",
                        }}
                      >
                        {strength > 0 ? (
                          <>
                            <div style={{ fontSize: "18px" }}>
                              {strength === 3
                                ? "🟢"
                                : strength === 2
                                  ? "🔵"
                                  : "🟡"}
                            </div>
                            <div
                              style={{
                                fontSize: "10px",
                                fontWeight: "700",
                                color: config.color,
                                marginTop: "2px",
                              }}
                            >
                              {config.label}
                            </div>
                          </>
                        ) : (
                          <div style={{ color: "#CBD5E1", fontSize: "20px" }}>
                            —
                          </div>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div
        style={{
          display: "flex",
          gap: "16px",
          marginTop: "20px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <span style={{ color: "#64748B", fontSize: "13px", fontWeight: "600" }}>
          Legend:
        </span>
        {Object.entries(strengthConfig).map(([key, val]) => (
          <div
            key={key}
            style={{ display: "flex", alignItems: "center", gap: "6px" }}
          >
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "6px",
                background: val.bg,
                border: `2px solid ${val.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "12px",
              }}
            >
              {key === "3"
                ? "🟢"
                : key === "2"
                  ? "🔵"
                  : key === "1"
                    ? "🟡"
                    : ""}
            </div>
            <span
              style={{ fontSize: "13px", color: "#475569", fontWeight: "500" }}
            >
              {val.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HeatMap;
