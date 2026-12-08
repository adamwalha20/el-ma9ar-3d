import React from 'react';
import { X, Calculator } from 'lucide-react';
import { ROOM_DEFINITIONS } from '../three/borjBuilder.js';
import { FURNITURE_CATALOG } from '../three/furnitureCatalog.js';

// Real Borj floor areas (m²) & wall areas (m²) computed from our exact 3D dimensions
const ROOM_METRICS = {
  hall: { floorM2: 40.0, wallM2: 72 },
  bedroom: { floorM2: 16.8, wallM2: 48 },
  salon: { floorM2: 13.0, wallM2: 42 },
  tealRoom: { floorM2: 8.8, wallM2: 36 },
  kitchen: { floorM2: 6.2, wallM2: 30 },
  courtyard: { floorM2: 96.0, wallM2: 88 },
};

// Realistic Tunisian renovation unit prices (TND / m², materials + labor)
const FLOOR_PRICES_TND = {
  concrete: { label: 'Béton Brut (Existant)', price: 0 },
  terracotta: { label: 'Terre Cuite / Bejmat', price: 50 },
  zellige: { label: 'Zellige Tounsi', price: 75 },
  wood: { label: 'Parquet Bois', price: 95 },
  marble: { label: 'Marbre / Terrazzo', price: 120 },
  grass: { label: 'Gazon Naturel / Aménagement', price: 35 },
};

// Realistic Tunisian furniture & decor prices (TND)
const ITEM_PRICES_TND = {
  sedari: 2400,
  sofa: 1850,
  armchair: 480,
  coffee_table: 350,
  tv_unit: 1650,
  mergoum: 420,
  bookshelf: 520,
  double_bed: 1750,
  nightstand: 260,
  wardrobe: 1350,
  desk: 680,
  dining_set: 1450,
  kitchen_l: 4800,
  kitchen_counter: 2200,
  fridge: 1850,
  bathroom_set: 1600,
  fanous_lamp: 240,
  potted_plant: 140,
  chicha_meida: 280,
  wall_art: 160,
  ac_unit: 1750,
  curtains: 290,
  pergola: 2900,
  feskia: 1950,
  mini_pool: 14500,
  outdoor_lounge: 1250,
  bbq: 450,
  car: 0,
  custom_wall: 650,
};

function fmt(n) {
  return Math.round(n).toLocaleString('fr-TN') + ' TND';
}

export default function BudgetModal({ roomStyles, rawMode, items, purchases = [], onClose }) {
  // 1. Compute Flooring & Wall Painting Renovation Costs
  let floorTotal = 0;
  let paintTotal = 0;

  const roomRows = Object.entries(ROOM_DEFINITIONS).map(([id, def]) => {
    const metrics = ROOM_METRICS[id] || { floorM2: 12, wallM2: 35 };
    const cfg = roomStyles[id] || { floor: 'concrete', wall: '#f4f1ea' };
    const flInfo = FLOOR_PRICES_TND[cfg.floor] || FLOOR_PRICES_TND.concrete;
    const flCost = metrics.floorM2 * flInfo.price;
    const ptCost = rawMode ? 0 : metrics.wallM2 * 18; // ~18 TND/m² enduit + peinture
    floorTotal += flCost;
    paintTotal += ptCost;
    return {
      id,
      name: def.name,
      m2: metrics.floorM2,
      floorLabel: flInfo.label,
      flCost,
      ptCost,
    };
  });

  // 2. Group Placed Furniture Items
  const counts = {};
  items.forEach((it) => {
    counts[it.type] = (counts[it.type] || 0) + 1;
  });

  let furnitureTotal = 0;
  const furnitureRows = Object.entries(counts)
    .map(([type, qty]) => {
      const def = FURNITURE_CATALOG.find((c) => c.id === type);
      const unit = ITEM_PRICES_TND[type] ?? 400;
      const sub = unit * qty;
      furnitureTotal += sub;
      return {
        type,
        icon: def?.icon || '📦',
        name: def?.name || type,
        qty,
        unit,
        sub,
      };
    })
    .filter((r) => r.unit > 0)
    .sort((a, b) => b.sub - a.sub);

  const realPurchasesTotal = purchases.reduce((s, p) => s + (Number(p.price) || 0), 0);
  const grandTotal = realPurchasesTotal + floorTotal + paintTotal + furnitureTotal;
  const perPersonReal = realPurchasesTotal / 6;
  const perPersonGrand = grandTotal / 6;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ width: 'min(820px, 95vw)' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calculator size={19} color="#4da39a" />
            <div>
              <div style={{ fontWeight: 600, fontSize: 15.5 }}>Estimateur Budget Rénovation — El Ma9ar (🇹🇳 TND)</div>
              <div style={{ fontSize: 12, color: '#9aa8b4' }}>
                Calcul automatique selon les surfaces (m²), revêtements, peinture & atheth posés en 3D
              </div>
            </div>
          </div>
          <button className="btn btn-icon" onClick={onClose} title="Fermer">
            <X size={18} />
          </button>
        </div>

        <div className="budget-body">
          {/* Summary KPI Cards */}
          <div className="budget-kpis">
            <div className="kpi-card" style={{ borderColor: 'rgba(224, 145, 69, 0.55)', background: 'rgba(224, 145, 69, 0.14)' }}>
              <div className="kpi-label">Mes Achats Réels</div>
              <div className="kpi-val" style={{ color: '#ffd39b' }}>{fmt(realPurchasesTotal)}</div>
              <div style={{ fontSize: 11, color: '#d8cfc2', marginTop: 2 }}>÷ 6 amis : {fmt(perPersonReal)}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Sols & Peinture</div>
              <div className="kpi-val">{fmt(floorTotal + paintTotal)}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Atheth Catalogue</div>
              <div className="kpi-val">{fmt(furnitureTotal)}</div>
            </div>
            <div className="kpi-card total">
              <div className="kpi-label">Total Global</div>
              <div className="kpi-val">{fmt(grandTotal)}</div>
              <div style={{ fontSize: 11, color: '#c4f5ef', marginTop: 2 }}>÷ 6 amis : {fmt(perPersonGrand)}</div>
            </div>
          </div>

          {/* Real Recorded Purchases Section */}
          {purchases.length > 0 && (
            <>
              <div className="budget-section-title">
                🛍️ Mes Achats Réels Enregistrés ({purchases.length} achats)
              </div>
              <table className="budget-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Catégorie</th>
                    <th>Date</th>
                    <th>Prix Payé</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((p) => (
                    <tr key={p.id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {p.imageData && (
                          <img
                            src={p.imageData}
                            alt={p.name}
                            style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover' }}
                          />
                        )}
                        <strong>{p.name}</strong>
                      </td>
                      <td>{p.category}</td>
                      <td>{p.date}</td>
                      <td style={{ color: '#ffd39b', fontWeight: 700 }}>{fmt(p.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {/* Rooms Table */}
          <div className="budget-section-title">Travaux par Pièce (Surface Intérieure : 84.8 m² + Cour 96 m²)</div>
          <table className="budget-table">
            <thead>
              <tr>
                <th>Pièce</th>
                <th>Surface</th>
                <th>Sol choisi</th>
                <th>Coût Sol</th>
                <th>Peinture</th>
              </tr>
            </thead>
            <tbody>
              {roomRows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name}</td>
                  <td>{r.m2} m²</td>
                  <td>{r.floorLabel}</td>
                  <td>{fmt(r.flCost)}</td>
                  <td>{fmt(r.ptCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Furniture Table */}
          <div className="budget-section-title" style={{ marginTop: 14 }}>
            Atheth & Aménagements ({furnitureRows.reduce((s, r) => s + r.qty, 0)} éléments)
          </div>
          {furnitureRows.length === 0 ? (
            <div style={{ fontSize: 13, color: '#9aa8b4', padding: '8px 0' }}>
              Aucun meuble posé pour le moment.
            </div>
          ) : (
            <table className="budget-table">
              <thead>
                <tr>
                  <th>Élément</th>
                  <th>Qté</th>
                  <th>Prix Unitaire</th>
                  <th>Sous-total</th>
                </tr>
              </thead>
              <tbody>
                {furnitureRows.map((f) => (
                  <tr key={f.type}>
                    <td>
                      {f.icon} {f.name}
                    </td>
                    <td>×{f.qty}</td>
                    <td>{fmt(f.unit)}</td>
                    <td style={{ color: '#ffd39b', fontWeight: 600 }}>{fmt(f.sub)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
