import { useState } from "react";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Attainment from "./pages/Attainment";
import AIPanel from "./pages/AIPanel";

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;
      case "attainment":
        return <Attainment />;
      case "ai":
        return <AIPanel />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F1F5F9",
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      <main style={{ maxWidth: "1400px", margin: "0 auto" }}>
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
