import {
  BrainCircuit,
  ClipboardList,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  Package,
  Stethoscope,
  Truck,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const menu = [
  { title: "Overview", icon: LayoutDashboard, path: "/" },
  { title: "AI copilot", icon: BrainCircuit, path: "/ai-insights" },
  { title: "Facilities", icon: Hospital, path: "/facilities" },
  { title: "Inventory", icon: Package, path: "/inventory" },
  { title: "Doctors", icon: Stethoscope, path: "/doctors" },
  { title: "Patient visits", icon: ClipboardList, path: "/patients" },
  { title: "Redistribution", icon: Truck, path: "/supply-chain" },
];

export default function Sidebar() {
  return (
    <aside className="dashboard-sidebar" aria-label="District operations navigation">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">
          <HeartPulse size={21} aria-hidden="true" />
        </span>
        <div>
          <p className="sidebar-brand-name">PulseGrid</p>
          <p className="sidebar-brand-caption">Healthcare operations</p>
        </div>
      </div>

      <nav aria-label="Main navigation" className="sidebar-nav">
        {menu.map(({ title, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className="sidebar-link"
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{title}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-indicator" aria-hidden="true" />
        District health workspace
        <br />
        Verified data · role-based access
      </div>
    </aside>
  );
}
