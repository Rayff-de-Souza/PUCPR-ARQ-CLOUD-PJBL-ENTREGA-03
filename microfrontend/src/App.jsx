import { useState } from "react";
import { AdminOrders } from "./features/adminOrders/AdminOrders";
import { RoutePlanner } from "./features/routePlanner/RoutePlanner";
import "leaflet/dist/leaflet.css";
import "./App.css";

export default function App() {
  const [activeTab, setActiveTab] = useState("planner");

  return (
    <main className="page">
      <header className="header">
        <h1>Delivery Route Planner</h1>
        <p>Planejamento de rota e gestao administrativa de pedidos via BFF.</p>
        <div className="tabs">
          <button
            className={activeTab === "planner" ? "tab active" : "tab"}
            onClick={() => setActiveTab("planner")}
          >
            Planejador de rota
          </button>
          <button
            className={activeTab === "admin" ? "tab active" : "tab"}
            onClick={() => setActiveTab("admin")}
          >
            Admin pedidos
          </button>
        </div>
      </header>

      {activeTab === "planner" ? <RoutePlanner /> : <AdminOrders />}
    </main>
  );
}
