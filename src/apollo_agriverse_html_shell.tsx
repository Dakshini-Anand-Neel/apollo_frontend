import { useState } from 'react';
import {
  Activity, AlertTriangle, BarChart3, Beaker, CheckCircle2, CloudRain,
  Droplets, FileText, Leaf, Map, PanelLeft, Play, Sprout
} from 'lucide-react';
import completeExperience from './apollo_agriverse_complete (6).html?raw';

const PANELS = [
  { id: 'twin', label: 'Digital Twin', icon: Map },
  { id: 'weather', label: 'Weather Intelligence', icon: CloudRain },
  { id: 'soil', label: 'Intelligent Soil', icon: Activity },
  { id: 'lifecycle', label: 'Grape Lifecycle', icon: Sprout },
  { id: 'hydrogel', label: 'Intelligent Hydrogels', icon: Beaker },
  { id: 'mulching', label: 'Smart Mulching', icon: Leaf },
  { id: 'predictions', label: 'Predictions', icon: BarChart3 },
  { id: 'recommendations', label: 'Recommendations', icon: CheckCircle2 },
  { id: 'simulation', label: 'Simulation', icon: Play },
  { id: 'analytics', label: 'Analytics', icon: Activity },
  { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { id: 'reports', label: 'Reports', icon: FileText },
];

const PANEL_CONTENT: Record<string, { heading: string; description: string; metrics: [string, string, string][] }> = {
  weather: { heading: 'Weather Intelligence', description: 'Microclimate conditions and the seven-day farm forecast.', metrics: [['Temperature', '28°C', 'Optimal'], ['Humidity', '65%', 'Stable'], ['Rain forecast', '12.5 mm', '18 hours']] },
  soil: { heading: 'Intelligent Soil', description: 'Root-zone telemetry and nutrient availability for the active field.', metrics: [['Soil moisture', '62%', 'Optimal'], ['Nitrogen', '62 kg/ha', 'Adequate'], ['Soil pH', '6.4', 'Healthy']] },
  lifecycle: { heading: 'Grape Lifecycle', description: 'Current grape phenology and stage-specific crop requirements.', metrics: [['Current stage', 'Flowering', 'Stage 3 of 7'], ['Days in stage', '12', '6 remaining'], ['Crop health', '88%', 'Healthy']] },
  hydrogel: { heading: 'Intelligent Hydrogels', description: 'Water-retention behaviour and controlled polymer release metrics.', metrics: [['Saturation', '73%', 'Active'], ['Stored water', '620 mL', 'Available'], ['Release rate', '18 mL/hr', 'Balanced']] },
  mulching: { heading: 'Smart Mulching', description: 'Sensor-integrated film performance across the grape rows.', metrics: [['Mulch coverage', '85%', 'Good'], ['Surface moisture', '58%', 'Protected'], ['Evaporation reduced', '41%', 'Effective']] },
  predictions: { heading: 'Predictions', description: 'Machine-learning projections based on current field telemetry.', metrics: [['Expected yield', '4.8 t/acre', 'High'], ['Water stress risk', '0.20', 'Low'], ['Wilt probability', '1.2%', 'Low']] },
  recommendations: { heading: 'Recommendations', description: 'Prioritized actions generated from the active field model.', metrics: [['Irrigation', 'Not required', 'Today'], ['Nutrient action', 'Add phosphorus', '25 kg/ha'], ['Next review', '18 hours', 'After rainfall']] },
  simulation: { heading: 'Simulation', description: 'Run a controlled crop and weather scenario against the digital twin.', metrics: [['Simulation day', '12 / 130', 'Running'], ['Scenario', 'Normal weather', 'Baseline'], ['Model confidence', '94.8%', 'High']] },
  analytics: { heading: 'Analytics', description: 'Farm performance indicators and longitudinal resource efficiency.', metrics: [['Soil health score', '78 / 100', 'Good'], ['Water efficiency', '2.6 kg/m³', 'Good'], ['Crop health index', '87%', 'Healthy']] },
  alerts: { heading: 'Alerts', description: 'Important field warnings and sensor events that need attention.', metrics: [['Open alerts', '3', 'Review'], ['Temperature', 'High tomorrow', 'Watch'], ['Nitrogen zone B2', 'Low', 'Action needed']] },
  reports: { heading: 'Reports', description: 'Generate and review field summaries for the current season.', metrics: [['Daily report', 'Ready', 'Today'], ['Crop report', 'Available', 'Week 2'], ['Export format', 'PDF / CSV', 'Supported']] },
};

/** Renders the supplied complete experience without changing its visuals. */
export default function ApolloAgriVerseDigitalTwin() {
  const [activePanel, setActivePanel] = useState('twin');
  const [isPanelMenuOpen, setIsPanelMenuOpen] = useState(true);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#040d1a]">
      <iframe
        title="Apollo AgriVerse complete digital twin"
        srcDoc={completeExperience}
        className="absolute inset-0 h-full w-full border-0 bg-[#040d1a]"
      />

      <button
        type="button"
        onClick={() => setIsPanelMenuOpen((isOpen) => !isOpen)}
        className="absolute left-4 top-4 z-40 flex items-center gap-2 rounded-lg border border-white/10 bg-[#07101d]/95 px-3 py-2 text-xs font-semibold text-slate-200 shadow-xl backdrop-blur-md hover:text-emerald-300"
        aria-label={isPanelMenuOpen ? 'Hide panels menu' : 'Show panels menu'}
      >
        <PanelLeft size={16} /> {isPanelMenuOpen ? 'Hide panels' : 'Show panels'}
      </button>

      {isPanelMenuOpen && <aside className="absolute left-4 top-16 z-30 w-56 rounded-xl border border-white/10 bg-[#07101d]/95 p-2 shadow-2xl backdrop-blur-md">
        <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-400">Farm panels</p>
        <nav className="max-h-[calc(100vh-7rem)] space-y-1 overflow-y-auto pr-1">
          {PANELS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActivePanel(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition ${
                activePanel === id
                  ? 'border border-emerald-400/40 bg-emerald-400/15 text-white'
                  : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={15} className={activePanel === id ? 'text-emerald-400' : ''} />
              {label}
            </button>
          ))}
        </nav>
      </aside>
      }

      {activePanel !== 'twin' && (
        <section className={`absolute inset-0 z-20 flex items-center justify-center bg-[#040d1a]/95 p-6 pt-20 backdrop-blur-xl ${isPanelMenuOpen ? 'pl-72' : 'pl-6'}`}>
          <div className="w-full max-w-5xl rounded-2xl border border-white/10 bg-[#07101d]/95 p-8 shadow-2xl">
            <div className="mb-8 flex items-start justify-between gap-6 border-b border-white/10 pb-6">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">Apollo AgriVerse</p>
                <h1 className="text-3xl font-semibold text-white">{PANEL_CONTENT[activePanel].heading}</h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-400">{PANEL_CONTENT[activePanel].description}</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePanel('twin')}
                className="shrink-0 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-400/20"
              >
                Back to Digital Twin
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {PANEL_CONTENT[activePanel].metrics.map(([label, value, status]) => (
                <article key={label} className="rounded-xl border border-white/10 bg-[#0b1726] p-5">
                  <p className="text-xs uppercase tracking-wider text-slate-400">{label}</p>
                  <p className="mt-3 text-2xl font-medium text-white">{value}</p>
                  <p className="mt-2 text-xs text-emerald-400">{status}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className={`pointer-events-none absolute bottom-5 z-30 rounded-full border border-white/10 bg-[#07101d]/90 px-4 py-2 text-[10px] font-mono uppercase tracking-widest text-slate-300 shadow-lg backdrop-blur-md ${isPanelMenuOpen ? 'left-4' : 'left-20'}`}>
        Active panel: <span className="text-emerald-400">{PANELS.find((panel) => panel.id === activePanel)?.label}</span>
      </div>
    </div>
  );
}
