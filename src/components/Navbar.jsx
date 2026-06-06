import { GraduationCap, LayoutDashboard, BarChart3, Brain } from "lucide-react";

const Navbar = ({ activePage, setActivePage }) => {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "attainment", label: "Attainment", icon: BarChart3 },
    { id: "ai", label: "AI Insights", icon: Brain },
  ];

  return (
    <nav
      style={{
        background: "linear-gradient(135deg, #0F3460 0%, #1A56A0 100%)",
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        height: "64px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginRight: "48px",
        }}
      >
        <GraduationCap size={28} color="#60A5FA" />
        <div>
          <div
            style={{
              color: "white",
              fontWeight: "700",
              fontSize: "18px",
              lineHeight: 1,
            }}
          >
            OBE Arnaught
          </div>
          <div style={{ color: "#93C5FD", fontSize: "11px" }}>
            DIU — Dept. of CSE
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <div style={{ display: "flex", gap: "8px" }}>
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 20px",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: isActive ? "600" : "400",
                background: isActive ? "rgba(255,255,255,0.2)" : "transparent",
                color: isActive ? "white" : "#93C5FD",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                if (!isActive)
                  e.currentTarget.style.background = "rgba(255,255,255,0.1)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = "transparent";
              }}
            >
              <Icon size={16} />
              {label}
            </button>
          );
        })}
      </div>

      {/* Right side badge */}
      <div
        style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <div
          style={{
            background: "rgba(255,255,255,0.15)",
            borderRadius: "20px",
            padding: "4px 14px",
            color: "#E0F2FE",
            fontSize: "12px",
          }}
        >
          Spring 2025
        </div>
        <div
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            background: "#2E86AB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "700",
            fontSize: "14px",
          }}
        >
          IQ
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
