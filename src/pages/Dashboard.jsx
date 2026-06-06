import {
  TrendingUp,
  TrendingDown,
  BookOpen,
  Award,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { ploSummary, studentMarks } from "../data/sampleData";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import HeatMap from "../components/HeatMap";

const Dashboard = () => {
  const avgPlo = Math.round(
    ploSummary.reduce((s, p) => s + p.attainment, 0) / ploSummary.length,
  );
  const criticalCount = ploSummary.filter((p) => p.attainment < 60).length;
  const goodCount = ploSummary.filter((p) => p.attainment >= 70).length;

  return (
    <div style={{ padding: "24px" }}>
      {/* Page Title */}
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{
            fontSize: "22px",
            fontWeight: "700",
            color: "#0F3460",
            margin: 0,
          }}
        >
          Program Overview — Spring 2025
        </h2>
        <p style={{ color: "#64748B", marginTop: "4px", fontSize: "14px" }}>
          Department of CSE · Daffodil International University
        </p>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {[
          {
            label: "Total Courses",
            value: studentMarks.length,
            icon: BookOpen,
            color: "#1A56A0",
            bg: "#EFF6FF",
            sub: "This semester",
          },
          {
            label: "Avg PLO Attainment",
            value: `${avgPlo}%`,
            icon: TrendingUp,
            color:
              avgPlo >= 70 ? "#16A34A" : avgPlo >= 60 ? "#D97706" : "#DC2626",
            bg: avgPlo >= 70 ? "#DCFCE7" : avgPlo >= 60 ? "#FEF3C7" : "#FEE2E2",
            sub: avgPlo >= 70 ? "On track" : "Needs improvement",
          },
          {
            label: "PLOs Achieved",
            value: `${goodCount}/${ploSummary.length}`,
            icon: CheckCircle,
            color: "#16A34A",
            bg: "#DCFCE7",
            sub: "Above 70% threshold",
          },
          {
            label: "Critical PLOs",
            value: criticalCount,
            icon: AlertTriangle,
            color: "#DC2626",
            bg: "#FEE2E2",
            sub: "Below 60% — urgent",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              style={{
                background: "white",
                borderRadius: "14px",
                padding: "20px",
                boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
                border: "1px solid #E2E8F0",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div>
                  <p
                    style={{
                      color: "#64748B",
                      fontSize: "12px",
                      fontWeight: "600",
                      margin: 0,
                    }}
                  >
                    {card.label}
                  </p>
                  <p
                    style={{
                      fontSize: "32px",
                      fontWeight: "800",
                      color: card.color,
                      margin: "4px 0 0",
                    }}
                  >
                    {card.value}
                  </p>
                </div>
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "12px",
                    background: card.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={20} color={card.color} />
                </div>
              </div>
              <p style={{ fontSize: "12px", color: "#94A3B8", margin: 0 }}>
                {card.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Radar + PLO List */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "20px",
          marginBottom: "24px",
        }}
      >
        {/* Radar Chart */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            border: "1px solid #E2E8F0",
            padding: "24px",
          }}
        >
          <h3
            style={{
              fontWeight: "700",
              color: "#0F3460",
              margin: "0 0 4px",
              fontSize: "16px",
            }}
          >
            PLO Attainment Radar
          </h3>
          <p
            style={{ color: "#64748B", fontSize: "12px", marginBottom: "16px" }}
          >
            Program-level outcome performance
          </p>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={ploSummary}>
              <PolarGrid stroke="#E2E8F0" />
              <PolarAngleAxis
                dataKey="plo"
                tick={{ fontSize: 12, fontWeight: 600, fill: "#475569" }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fontSize: 10, fill: "#94A3B8" }}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                formatter={(val) => [`${val}%`, "Attainment"]}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #E2E8F0",
                }}
              />
              <Radar
                dataKey="attainment"
                stroke="#1A56A0"
                fill="#1A56A0"
                fillOpacity={0.25}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* PLO Attainment List */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            border: "1px solid #E2E8F0",
            padding: "24px",
          }}
        >
          <h3
            style={{
              fontWeight: "700",
              color: "#0F3460",
              margin: "0 0 4px",
              fontSize: "16px",
            }}
          >
            PLO Breakdown
          </h3>
          <p
            style={{ color: "#64748B", fontSize: "12px", marginBottom: "20px" }}
          >
            Individual outcome attainment levels
          </p>
          {ploSummary.map((plo) => {
            const isGood = plo.attainment >= 70;
            const isWarn = plo.attainment >= 60 && plo.attainment < 70;
            const color = isGood ? "#16A34A" : isWarn ? "#D97706" : "#DC2626";
            const bg = isGood ? "#DCFCE7" : isWarn ? "#FEF3C7" : "#FEE2E2";
            const label = isGood ? "Good" : isWarn ? "Warning" : "Critical";
            const Icon = isGood
              ? CheckCircle
              : isWarn
                ? AlertTriangle
                : TrendingDown;

            return (
              <div key={plo.plo} style={{ marginBottom: "14px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "6px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <Icon size={14} color={color} />
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#1E293B",
                      }}
                    >
                      {plo.plo}
                    </span>
                    <span style={{ fontSize: "12px", color: "#64748B" }}>
                      {plo.title}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: "4px",
                        background: bg,
                        color: color,
                        fontSize: "11px",
                        fontWeight: "600",
                      }}
                    >
                      {label}
                    </span>
                    <span
                      style={{ fontSize: "14px", fontWeight: "700", color }}
                    >
                      {plo.attainment}%
                    </span>
                  </div>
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
                      background: color,
                      transition: "width 1s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Heatmap Section */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          border: "1px solid #E2E8F0",
        }}
      >
        <HeatMap />
      </div>
    </div>
  );
};

export default Dashboard;
