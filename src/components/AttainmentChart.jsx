import { useState, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Upload,
  Download,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  FileText,
} from "lucide-react";
import { studentMarks, csvTemplate, courseInfo } from "../data/sampleData";
import Papa from "papaparse";

// Attainment calculation formula
const calculateAttainment = (marks, weights) => {
  const { ct, mid, final } = weights;
  const ctPct = (marks.ct.obtained / marks.ct.total) * 100;
  const midPct = (marks.mid.obtained / marks.mid.total) * 100;
  const finalPct = (marks.final.obtained / marks.final.total) * 100;
  return Math.round((ctPct * ct + midPct * mid + finalPct * final) * 10) / 10;
};

const getStatus = (value) => {
  if (value >= courseInfo.threshold.good)
    return {
      label: "Good",
      color: "#16A34A",
      bg: "#DCFCE7",
      icon: CheckCircle,
    };
  if (value >= courseInfo.threshold.warning)
    return {
      label: "Warning",
      color: "#D97706",
      bg: "#FEF3C7",
      icon: AlertTriangle,
    };
  return {
    label: "Needs Attention",
    color: "#DC2626",
    bg: "#FEE2E2",
    icon: AlertCircle,
  };
};

const getBarColor = (value) => {
  if (value >= 70) return "#16A34A";
  if (value >= 60) return "#F59E0B";
  return "#EF4444";
};

// Custom Tooltip for chart
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    const status = getStatus(val);
    const Icon = status.icon;
    return (
      <div
        style={{
          background: "white",
          border: "1px solid #E2E8F0",
          borderRadius: "10px",
          padding: "12px 16px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
        }}
      >
        <p
          style={{
            fontWeight: "700",
            color: "#0F3460",
            marginBottom: "6px",
            fontSize: "13px",
          }}
        >
          {payload[0].payload.cloId} — {payload[0].payload.title}
        </p>
        <p style={{ color: "#64748B", fontSize: "12px", marginBottom: "8px" }}>
          Bloom's: {payload[0].payload.blooms}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Icon size={14} color={status.color} />
          <span
            style={{ fontWeight: "700", color: status.color, fontSize: "15px" }}
          >
            {val}%
          </span>
          <span
            style={{
              padding: "2px 8px",
              borderRadius: "4px",
              background: status.bg,
              color: status.color,
              fontSize: "11px",
              fontWeight: "600",
            }}
          >
            {status.label}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const AttainmentChart = () => {
  const [selectedCourse, setSelectedCourse] = useState(0);
  const [uploadedData, setUploadedData] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Get current course data (uploaded or sample)
  const currentCourse = uploadedData || studentMarks[selectedCourse];

  // Calculate attainment for all CLOs
  const chartData = currentCourse.clos.map((clo) => ({
    cloId: clo.cloId,
    title: clo.title,
    blooms: clo.blooms || "N/A",
    attainment: calculateAttainment(clo.marks, courseInfo.weights),
  }));

  const avgAttainment = Math.round(
    chartData.reduce((sum, d) => sum + d.attainment, 0) / chartData.length,
  );

  // CSV Upload handler
  const handleCSV = (file) => {
    setUploadError("");
    setUploadSuccess(false);

    if (!file.name.endsWith(".csv")) {
      setUploadError("Please upload a .csv file only.");
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const requiredColumns = [
            "clo_id",
            "clo_title",
            "blooms_level",
            "ct_obtained",
            "ct_total",
            "mid_obtained",
            "mid_total",
            "final_obtained",
            "final_total",
          ];

          const headers = Object.keys(results.data[0] || {});
          const missing = requiredColumns.filter(
            (col) => !headers.includes(col),
          );

          if (missing.length > 0) {
            setUploadError(`Missing columns: ${missing.join(", ")}`);
            return;
          }

          const parsed = {
            courseId: "UPLOADED",
            courseName: file.name.replace(".csv", ""),
            semester: "Uploaded",
            totalStudents: "—",
            clos: results.data.map((row) => ({
              cloId: row.clo_id,
              title: row.clo_title,
              blooms: row.blooms_level,
              marks: {
                ct: {
                  obtained: parseFloat(row.ct_obtained),
                  total: parseFloat(row.ct_total),
                },
                mid: {
                  obtained: parseFloat(row.mid_obtained),
                  total: parseFloat(row.mid_total),
                },
                final: {
                  obtained: parseFloat(row.final_obtained),
                  total: parseFloat(row.final_total),
                },
              },
            })),
          };

          setUploadedData(parsed);
          setUploadSuccess(true);
        } catch {
          setUploadError("Error parsing file. Please check the format.");
        }
      },
    });
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleCSV(file);
  }, []);

  // Download CSV template
  const downloadTemplate = () => {
    const blob = new Blob([csvTemplate], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clo_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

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
          CLO Attainment Calculator
        </h2>
        <p style={{ color: "#64748B", marginTop: "4px", fontSize: "14px" }}>
          Upload your CLO marks or use sample data — attainment is calculated
          automatically
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "20px",
          marginBottom: "28px",
        }}
      >
        {/* Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          style={{
            border: `2px dashed ${isDragging ? "#1A56A0" : uploadSuccess ? "#16A34A" : "#CBD5E1"}`,
            borderRadius: "14px",
            padding: "28px",
            textAlign: "center",
            background: isDragging
              ? "#EFF6FF"
              : uploadSuccess
                ? "#F0FDF4"
                : "#F8FAFC",
            transition: "all 0.2s",
            cursor: "pointer",
          }}
          onClick={() => document.getElementById("csvInput").click()}
        >
          <input
            id="csvInput"
            type="file"
            accept=".csv"
            style={{ display: "none" }}
            onChange={(e) => handleCSV(e.target.files[0])}
          />

          {uploadSuccess ? (
            <>
              <CheckCircle
                size={36}
                color="#16A34A"
                style={{ margin: "0 auto 10px" }}
              />
              <p
                style={{
                  fontWeight: "700",
                  color: "#16A34A",
                  fontSize: "15px",
                }}
              >
                File uploaded successfully!
              </p>
              <p style={{ color: "#64748B", fontSize: "13px" }}>
                {uploadedData?.courseName}
              </p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setUploadedData(null);
                  setUploadSuccess(false);
                }}
                style={{
                  marginTop: "10px",
                  padding: "6px 16px",
                  borderRadius: "6px",
                  border: "1px solid #E2E8F0",
                  background: "white",
                  color: "#64748B",
                  cursor: "pointer",
                  fontSize: "12px",
                }}
              >
                Clear & use sample data
              </button>
            </>
          ) : (
            <>
              <Upload
                size={36}
                color={isDragging ? "#1A56A0" : "#94A3B8"}
                style={{ margin: "0 auto 10px" }}
              />
              <p
                style={{
                  fontWeight: "600",
                  color: "#475569",
                  fontSize: "15px",
                }}
              >
                Drag & drop your CLO CSV file
              </p>
              <p style={{ color: "#94A3B8", fontSize: "13px" }}>
                or click to browse
              </p>
              {uploadError && (
                <p
                  style={{
                    color: "#DC2626",
                    fontSize: "12px",
                    marginTop: "8px",
                    fontWeight: "600",
                  }}
                >
                  ⚠ {uploadError}
                </p>
              )}
            </>
          )}
        </div>

        {/* Template Download + Course Selector */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <button
            onClick={downloadTemplate}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "16px 20px",
              borderRadius: "12px",
              border: "2px solid #E2E8F0",
              background: "white",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "#1A56A0")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "#E2E8F0")
            }
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "#EFF6FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Download size={20} color="#1A56A0" />
            </div>
            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  fontWeight: "600",
                  color: "#0F3460",
                  fontSize: "14px",
                }}
              >
                Download CSV Template
              </div>
              <div style={{ color: "#64748B", fontSize: "12px" }}>
                Fill and upload your CLO marks
              </div>
            </div>
          </button>

          {/* Sample course selector (only if no upload) */}
          {!uploadedData && (
            <div
              style={{
                background: "white",
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                padding: "16px",
              }}
            >
              <p
                style={{
                  color: "#64748B",
                  fontSize: "12px",
                  fontWeight: "600",
                  marginBottom: "10px",
                }}
              >
                OR USE SAMPLE DATA
              </p>
              {studentMarks.map((course, i) => (
                <button
                  key={course.courseId}
                  onClick={() => setSelectedCourse(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    width: "100%",
                    padding: "8px 12px",
                    marginBottom: "6px",
                    borderRadius: "8px",
                    border: "none",
                    background:
                      selectedCourse === i ? "#EFF6FF" : "transparent",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <FileText
                    size={14}
                    color={selectedCourse === i ? "#1A56A0" : "#94A3B8"}
                  />
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: selectedCourse === i ? "600" : "400",
                      color: selectedCourse === i ? "#1A56A0" : "#475569",
                    }}
                  >
                    {course.courseName}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "14px",
          marginBottom: "24px",
        }}
      >
        {[
          {
            label: "Total CLOs",
            value: chartData.length,
            color: "#1A56A0",
            bg: "#EFF6FF",
          },
          {
            label: "Avg Attainment",
            value: `${avgAttainment}%`,
            color: getStatus(avgAttainment).color,
            bg: getStatus(avgAttainment).bg,
          },
          {
            label: "Above 70%",
            value: chartData.filter((d) => d.attainment >= 70).length,
            color: "#16A34A",
            bg: "#DCFCE7",
          },
          {
            label: "Needs Attention",
            value: chartData.filter((d) => d.attainment < 60).length,
            color: "#DC2626",
            bg: "#FEE2E2",
          },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              background: card.bg,
              borderRadius: "12px",
              padding: "16px",
              textAlign: "center",
            }}
          >
            <div
              style={{ fontSize: "28px", fontWeight: "800", color: card.color }}
            >
              {card.value}
            </div>
            <div
              style={{
                fontSize: "12px",
                color: "#64748B",
                marginTop: "4px",
                fontWeight: "500",
              }}
            >
              {card.label}
            </div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          border: "1px solid #E2E8F0",
          padding: "24px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div>
            <h3
              style={{
                fontWeight: "700",
                color: "#0F3460",
                margin: 0,
                fontSize: "16px",
              }}
            >
              {currentCourse.courseName}
            </h3>
            <p style={{ color: "#64748B", fontSize: "12px", marginTop: "4px" }}>
              Weights — CT: 20% | Mid: 30% | Final: 50%
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", fontSize: "12px" }}>
            {[
              { color: "#16A34A", label: "≥ 70% Good" },
              { color: "#F59E0B", label: "60–70% Warning" },
              { color: "#EF4444", label: "< 60% Needs Attention" },
            ].map((item) => (
              <div
                key={item.label}
                style={{ display: "flex", alignItems: "center", gap: "5px" }}
              >
                <div
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "3px",
                    background: item.color,
                  }}
                />
                <span style={{ color: "#64748B" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis
              dataKey="cloId"
              tick={{ fontSize: 13, fontWeight: 600, fill: "#475569" }}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: "#94A3B8" }}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={70}
              stroke="#16A34A"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{ value: "70% Target", fill: "#16A34A", fontSize: 11 }}
            />
            <ReferenceLine
              y={60}
              stroke="#F59E0B"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{ value: "60% Min", fill: "#F59E0B", fontSize: 11 }}
            />
            <Bar dataKey="attainment" radius={[8, 8, 0, 0]} maxBarSize={70}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={getBarColor(entry.attainment)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AttainmentChart;
