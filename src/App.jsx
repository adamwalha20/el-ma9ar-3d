import React, { useEffect, useRef, useState } from 'react';
import {
  Sofa,
  Paintbrush,
  Camera,
  Sun,
  Sunset,
  Moon,
  Sunrise,
  Eye,
  Footprints,
  Images,
  Download,
  Upload,
  RotateCw,
  RotateCcw,
  Copy,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  Grid,
  Sparkles,
  Home,
  Map,
  X,
  User,
  Flashlight,
  Calculator,
  SplitSquareHorizontal,
  Volume2,
  VolumeX,
  ImagePlus,
  DoorOpen,
  BrickWall,
  ShoppingBag,
  Plus,
} from 'lucide-react';
import { BorjSceneManager } from './three/sceneManager.js';
import { ROOM_DEFINITIONS } from './three/borjBuilder.js';
import { FURNITURE_CATALOG, FURNITURE_CATEGORIES } from './three/furnitureCatalog.js';
import { DESIGN_PRESETS } from './three/presets.js';
import ReferenceModal from './components/ReferenceModal.jsx';
import BudgetModal from './components/BudgetModal.jsx';
import AddPurchaseModal from './components/AddPurchaseModal.jsx';
import MobileJoystick from './components/MobileJoystick.jsx';
import { ambientSound } from './audio/ambientAudio.js';

const STORAGE_KEY = 'el_ma9ar_borj_design_v6';

const WALL_SWATCHES = [
  { name: 'Chaux Blanche', hex: '#f6f2ea' },
  { name: 'Sable Chaud', hex: '#e8dcc8' },
  { name: 'Menthe Borj', hex: '#b7d4cf' },
  { name: 'Bleu Sidi Bou', hex: '#a9cce3' },
  { name: 'Terracotta Doux', hex: '#d9a48c' },
  { name: 'Vert Sauge', hex: '#c2cfc0' },
  { name: 'Gris Pierre', hex: '#d3d0c9' },
];

const FLOOR_OPTIONS = [
  { id: 'zellige', label: 'Zellige Tounsi' },
  { id: 'wood', label: 'Parquet Bois' },
  { id: 'terracotta', label: 'Terre Cuite' },
  { id: 'marble', label: 'Marbre Crème' },
  { id: 'concrete', label: 'Béton Brut' },
  { id: 'grass', label: 'Gazon (Cour)' },
];

const WOOD_SWATCHES = [
  { name: 'Vert Sauge Original', hex: '#6b8f82' },
  { name: 'Bleu Sidi Bou', hex: '#2678b2' },
  { name: 'Bois Noyer', hex: '#6e4b2f' },
  { name: 'Anthracite', hex: '#3a4245' },
  { name: 'Blanc Cassé', hex: '#e8e2d5' },
];

const GATE_SWATCHES = [
  { name: 'Bleu Ciel Original', hex: '#76b9e8' },
  { name: 'Bleu Sidi Bou', hex: '#1e6ca8' },
  { name: 'Vert Olive', hex: '#557358' },
  { name: 'Noir Forgé', hex: '#2b3036' },
];

const ITEM_SWATCHES = ['#a6362c', '#3f5d6b', '#c48a47', '#5c7c73', '#7a5233', '#d9ccb8', '#2b3036', '#1e6b8c'];

export default function App() {
  const mountRef = useRef(null);
  const managerRef = useRef(null);
  const fileInputRef = useRef(null);
  const artInputRef = useRef(null);

  const [panelOpen, setPanelOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 768 : true));
  const [activeTab, setActiveTab] = useState('purchases'); // 'purchases' | 'furniture' | 'customize' | 'cameras'
  const [category, setCategory] = useState('all');
  const [placingType, setPlacingType] = useState(null);
  const [placingLabel, setPlacingLabel] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [snapGrid, setSnapGrid] = useState(true);

  const [roofMode, setRoofMode] = useState('cutaway'); // 'cutaway' | 'beams' | 'full'
  const [timeOfDay, setTimeOfDay] = useState('morning');
  const [walkMode, setWalkMode] = useState(false);
  const [thirdPerson, setThirdPerson] = useState(false);
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [lookedDoor, setLookedDoor] = useState(null);
  const [walkTelemetry, setWalkTelemetry] = useState({ x: 2.0, z: 1.3, yaw: 0.65, room: 'Wast Eddar (Grand Salon & Koujina)' });
  const [activePreset, setActivePreset] = useState('raw');
  const [showRefs, setShowRefs] = useState(false);
  const [showBudget, setShowBudget] = useState(false);
  const [showAddPurchase, setShowAddPurchase] = useState(false);
  const [purchases, setPurchases] = useState([]);
  const [soundOn, setSoundOn] = useState(false);
  const [compareBeforeImg, setCompareBeforeImg] = useState(null);
  const [compareSplit, setCompareSplit] = useState(50);
  const [toast, setToast] = useState(null);

  // Architectural style state (Borj Brut by default!)
  const [targetRoom, setTargetRoom] = useState('all');
  const [rawMode, setRawMode] = useState(true);
  const [woodworkColor, setWoodworkColor] = useState('#6b8f82');
  const [gateColor, setGateColor] = useState('#76b9e8');
  const [roomStyles, setRoomStyles] = useState(DESIGN_PRESETS.raw.rooms);

  const purchasesRef = useRef(purchases);
  purchasesRef.current = purchases;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  };

  const persistState = (nextRooms, nextRaw, nextWood, nextGate, nextTime, nextPurchases) => {
    const mgr = managerRef.current;
    if (!mgr) return;
    try {
      const payload = {
        rooms: nextRooms ?? roomStyles,
        rawMode: nextRaw ?? rawMode,
        woodworkColor: nextWood ?? woodworkColor,
        gateColor: nextGate ?? gateColor,
        timeOfDay: nextTime ?? timeOfDay,
        purchases: nextPurchases ?? purchasesRef.current,
        items: mgr.serializeItems(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  };

  // Initialize Three.js Studio Engine
  useEffect(() => {
    if (!mountRef.current) return;
    const mgr = new BorjSceneManager(mountRef.current, {
      onSelectionChanged: (sel) => setSelectedItem(sel),
      onPlacementChanged: (type, cfg) => {
        setPlacingType(type);
        setPlacingLabel(cfg?.name || null);
      },
      onWalkModeChanged: (w) => {
        setWalkMode(w);
        if (!w) setRoofMode('cutaway');
      },
      onThirdPersonChanged: (tp) => setThirdPerson(tp),
      onFlashlightChanged: (fl) => setFlashlightOn(fl),
      onPointerLockChanged: (pl) => setPointerLocked(pl),
      onLookInteractiveChanged: (door) => setLookedDoor(door),
      onWalkTelemetry: (t) => setWalkTelemetry(t),
      onInteractiveToggled: (label, isOpen) => showToast(`${label} : ${isOpen ? 'Ouvert(e)' : 'Fermé(e)'}`),
      onItemsChanged: () => persistState(),
    });
    managerRef.current = mgr;

    // Load saved state or default Borj Brut (État Actuel!)
    let loaded = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = JSON.parse(raw);
    } catch {
      loaded = null;
    }

    const initial = loaded || DESIGN_PRESETS.raw;
    if (loaded?.purchases) {
      setPurchases(loaded.purchases);
      purchasesRef.current = loaded.purchases;
    }
    applyFullDesign(mgr, initial, loaded ? null : 'raw');

    return () => {
      ambientSound.stop();
      mgr.dispose();
      managerRef.current = null;
    };
  }, []);

  const applyFullDesign = (mgr, design, presetId = null) => {
    const rooms = design.rooms || DESIGN_PRESETS.traditional.rooms;
    const isRaw = Boolean(design.rawMode);
    const wood = design.woodworkColor || '#6b8f82';
    const gate = design.gateColor || '#76b9e8';
    const tod = design.timeOfDay || 'sunset';

    Object.entries(rooms).forEach(([rId, cfg]) => {
      mgr.borj.setRoomWall(rId, cfg.wall, isRaw);
      mgr.borj.setRoomFloor(rId, cfg.floor);
    });
    mgr.borj.setWoodworkColor(wood);
    mgr.borj.setGateColor(gate);
    mgr.setTimeOfDay(tod);
    mgr.loadItems(design.items || []);

    setRoomStyles(rooms);
    setRawMode(isRaw);
    setWoodworkColor(wood);
    setGateColor(gate);
    setTimeOfDay(tod);
    if (presetId) setActivePreset(presetId);
  };

  const handleApplyPreset = (presetKey) => {
    const preset = DESIGN_PRESETS[presetKey];
    if (!preset || !managerRef.current) return;
    applyFullDesign(managerRef.current, preset, presetKey);
    persistState(preset.rooms, preset.rawMode, preset.woodworkColor, preset.gateColor, preset.timeOfDay);
    showToast(`Style appliqué : ${preset.label}`);
  };

  const handleWallColor = (hex) => {
    const mgr = managerRef.current;
    if (!mgr) return;
    const updated = { ...roomStyles };
    const ids = targetRoom === 'all' ? Object.keys(ROOM_DEFINITIONS) : [targetRoom];
    ids.forEach((id) => {
      updated[id] = { ...updated[id], wall: hex };
      mgr.borj.setRoomWall(id, hex, rawMode);
    });
    setRoomStyles(updated);
    setActivePreset(null);
    persistState(updated);
  };

  const handleToggleRaw = () => {
    const nextRaw = !rawMode;
    const mgr = managerRef.current;
    if (!mgr) return;
    Object.entries(roomStyles).forEach(([id, cfg]) => {
      mgr.borj.setRoomWall(id, cfg.wall, nextRaw);
    });
    setRawMode(nextRaw);
    setActivePreset(null);
    persistState(roomStyles, nextRaw);
  };

  const handleFloorType = (floorId) => {
    const mgr = managerRef.current;
    if (!mgr) return;
    const updated = { ...roomStyles };
    const ids = targetRoom === 'all' ? Object.keys(ROOM_DEFINITIONS) : [targetRoom];
    ids.forEach((id) => {
      updated[id] = { ...updated[id], floor: floorId };
      mgr.borj.setRoomFloor(id, floorId);
    });
    setRoomStyles(updated);
    setActivePreset(null);
    persistState(updated);
  };

  const handleWoodwork = (hex) => {
    setWoodworkColor(hex);
    managerRef.current?.borj.setWoodworkColor(hex);
    persistState(roomStyles, rawMode, hex);
  };

  const handleGate = (hex) => {
    setGateColor(hex);
    managerRef.current?.borj.setGateColor(hex);
    persistState(roomStyles, rawMode, woodworkColor, hex);
  };

  const handleRoof = (mode) => {
    setRoofMode(mode);
    managerRef.current?.borj.setRoofMode(mode);
  };

  const handleTime = (mode) => {
    setTimeOfDay(mode);
    managerRef.current?.setTimeOfDay(mode);
    if (soundOn) ambientSound.setMode(mode === 'night' || mode === 'sunset' ? 'night' : 'day');
    persistState(roomStyles, rawMode, woodworkColor, gateColor, mode);
  };

  const handleToggleSound = () => {
    if (soundOn) {
      ambientSound.stop();
      setSoundOn(false);
      showToast('Son ambiance désactivé');
    } else {
      ambientSound.start(timeOfDay === 'night' || timeOfDay === 'sunset' ? 'night' : 'day');
      setSoundOn(true);
      showToast('Ambiance Jarda & Feskia activée 🐦⛲');
    }
  };

  const handleStartCompare = () => {
    if (compareBeforeImg) {
      setCompareBeforeImg(null);
      return;
    }
    const mgr = managerRef.current;
    if (!mgr) return;
    const rawImg = mgr.captureBeforeRawSnapshot(roomStyles, rawMode);
    setCompareSplit(50);
    setCompareBeforeImg(rawImg);
  };

  const handleArtImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !managerRef.current) return;
    const reader = new FileReader();
    reader.onload = () => {
      managerRef.current.setSelectedCustomImage(reader.result);
      showToast('Votre photo a été accrochée au tableau ! 🖼️');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleToggleWalk = () => {
    const next = !walkMode;
    setWalkMode(next);
    if (next) {
      setRoofMode('full');
      setPanelOpen(false);
    } else {
      setRoofMode('cutaway');
      setPanelOpen(true);
    }
    managerRef.current?.setWalkMode(next);
  };

  const handleScreenshot = () => {
    const url = managerRef.current?.captureScreenshot();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `el-ma9ar-3d-${Date.now()}.png`;
    a.click();
    showToast('Capture 3D téléchargée !');
  };

  const handleSavePurchase = (purchase, placeNow) => {
    const next = [purchase, ...purchases];
    setPurchases(next);
    purchasesRef.current = next;
    setShowAddPurchase(false);
    persistState(roomStyles, rawMode, woodworkColor, gateColor, timeOfDay, next);
    if (placeNow) {
      managerRef.current?.startPlacement('custom_purchase', purchase);
      if (window.innerWidth <= 768) setPanelOpen(false);
      showToast(`"${purchase.name}" (${purchase.price} TND) prêt à poser en 3D !`);
    } else {
      showToast(`Achat enregistré : ${purchase.name} (${purchase.price} TND)`);
    }
  };

  const handleDeletePurchase = (id) => {
    const next = purchases.filter((p) => p.id !== id);
    setPurchases(next);
    purchasesRef.current = next;
    persistState(roomStyles, rawMode, woodworkColor, gateColor, timeOfDay, next);
    showToast('Achat supprimé de la liste.');
  };

  const handleExportJSON = () => {
    const mgr = managerRef.current;
    if (!mgr) return;
    const data = {
      rooms: roomStyles,
      rawMode,
      woodworkColor,
      gateColor,
      timeOfDay,
      purchases,
      items: mgr.serializeItems(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'el-ma9ar-design.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Projet sauvegardé en JSON !');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file || !managerRef.current) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed.purchases) {
          setPurchases(parsed.purchases);
          purchasesRef.current = parsed.purchases;
        }
        applyFullDesign(managerRef.current, parsed, null);
        persistState(parsed.rooms, parsed.rawMode, parsed.woodworkColor, parsed.gateColor, parsed.timeOfDay, parsed.purchases);
        showToast('Projet importé avec succès !');
      } catch {
        showToast('Fichier JSON invalide.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredCatalog =
    category === 'all' ? FURNITURE_CATALOG : FURNITURE_CATALOG.filter((c) => c.category === category);

  const selectedDef = selectedItem ? FURNITURE_CATALOG.find((c) => c.id === selectedItem.type) : null;

  return (
    <div className="studio-root">
      {/* 3D Canvas Viewport */}
      <div ref={mountRef} className={`viewport-3d ${placingType ? 'placing' : ''}`} />

      {/* Top Floating Bar */}
      <div className="top-bar">
        <div className="glass-pill brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="brand-icon">M</div>
            <div>
              <div className="brand-title">El Ma9ar</div>
              <div className="brand-sub">Borj 3D Studio</div>
            </div>
          </div>

          <div className="mobile-header-actions">
            <button
              className="btn active"
              onClick={() => setShowAddPurchase(true)}
              title="Nouvel achat Photo → 3D"
            >
              <Plus size={14} /> Achat
            </button>
            <button
              className={`btn ${walkMode ? 'teal active' : ''}`}
              onClick={handleToggleWalk}
              title="Visiter en 1ère personne"
            >
              <Footprints size={14} /> {walkMode ? 'Stop' : 'Visite'}
            </button>
            <button className="btn btn-icon" onClick={() => setShowBudget(true)} title="Budget TND (÷6)">
              <Calculator size={15} />
            </button>
            <button className="btn btn-icon" onClick={() => setShowRefs(true)} title="Photos & Plan">
              <Images size={15} />
            </button>
          </div>
        </div>

        {/* Presets (Borj Brut first!) — Desktop top bar */}
        <div className="glass-pill seg-group desktop-only-pill">
          <Sparkles size={14} color="#e09145" style={{ marginLeft: 4, marginRight: 2 }} />
          {['raw', 'traditional', 'modern'].map((key) => {
            const p = DESIGN_PRESETS[key];
            return (
              <button
                key={p.id}
                className={`btn ${activePreset === p.id ? 'active' : ''}`}
                onClick={() => handleApplyPreset(p.id)}
                title={p.description}
              >
                {p.id === 'raw' ? 'Borj Brut' : p.id === 'traditional' ? 'Dar Tounsia' : 'Moderne'}
              </button>
            );
          })}
        </div>

        {/* Roof & Time & Actions — Desktop top bar */}
        <div className="glass-pill desktop-only-pill">
          <div className="seg-group" title="Affichage du toit">
            <button className={`btn teal ${roofMode === 'cutaway' ? 'active' : ''}`} onClick={() => handleRoof('cutaway')}>
              <Eye size={14} /> Ouvert
            </button>
            <button className={`btn teal ${roofMode === 'beams' ? 'active' : ''}`} onClick={() => handleRoof('beams')}>
              Poutres
            </button>
            <button className={`btn teal ${roofMode === 'full' ? 'active' : ''}`} onClick={() => handleRoof('full')}>
              Toit
            </button>
          </div>

          <div className="divider-v" />

          <div className="seg-group" title="Lumière & Ambiance">
            <button className={`btn btn-icon ${timeOfDay === 'morning' ? 'active' : ''}`} onClick={() => handleTime('morning')} title="Matin">
              <Sunrise size={15} />
            </button>
            <button className={`btn btn-icon ${timeOfDay === 'noon' ? 'active' : ''}`} onClick={() => handleTime('noon')} title="Midi">
              <Sun size={15} />
            </button>
            <button className={`btn btn-icon ${timeOfDay === 'sunset' ? 'active' : ''}`} onClick={() => handleTime('sunset')} title="Coucher de soleil">
              <Sunset size={15} />
            </button>
            <button className={`btn btn-icon ${timeOfDay === 'night' ? 'active' : ''}`} onClick={() => handleTime('night')} title="Nuit (Lumières allumées)">
              <Moon size={15} />
            </button>
          </div>

          <div className="divider-v" />

          <button className="btn active desktop-only-cta" onClick={() => setShowAddPurchase(true)} title="Enregistrer un nouvel achat (photo + prix TND) en 3D">
            <Plus size={14} /> Achat 3D
          </button>

          <button className={`btn desktop-only-cta ${walkMode ? 'active' : ''}`} onClick={handleToggleWalk} title="Visiter le borj à pied (WASD + souris)">
            <Footprints size={14} /> {walkMode ? 'Quitter Visite' : 'Visiter'}
          </button>

          <button className={`btn ${compareBeforeImg ? 'active' : ''}`} onClick={handleStartCompare} title="Comparer Avant (Brut) / Après (Rénové)">
            <SplitSquareHorizontal size={14} /> Avant/Après
          </button>

          <button className="btn" onClick={() => setShowBudget(true)} title="Estimateur de budget en TND">
            <Calculator size={14} /> Budget
          </button>

          <button className={`btn btn-icon ${soundOn ? 'teal active' : ''}`} onClick={handleToggleSound} title="Ambiance sonore (Jarda & Feskia)">
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button className="btn" onClick={() => setShowRefs(true)} title="Voir les vraies photos & le plan">
            <Images size={14} /> Photos
          </button>

          <button className="btn btn-icon" onClick={handleScreenshot} title="Prendre une capture PNG">
            <Camera size={15} />
          </button>

          <button className="btn btn-icon" onClick={handleExportJSON} title="Exporter le design (JSON)">
            <Download size={15} />
          </button>

          <button className="btn btn-icon" onClick={() => fileInputRef.current?.click()} title="Importer un design (JSON)">
            <Upload size={15} />
          </button>
          <input ref={fileInputRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImportJSON} />
        </div>
      </div>

      {/* Panel Collapse Button */}
      <button
        className={`glass-pill btn btn-icon panel-toggle ${panelOpen ? 'open' : ''}`}
        onClick={() => setPanelOpen((v) => !v)}
        title={panelOpen ? 'Masquer le panneau' : 'Ouvrir le panneau'}
      >
        {panelOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
      </button>

      {/* Left Studio Sidebar (Desktop) / Native Bottom Sheet (Mobile) */}
      <aside className={`left-panel ${panelOpen ? '' : 'collapsed'}`}>
        <div className="sheet-header-mobile" onClick={() => setPanelOpen(false)}>
          <div className="sheet-grabber" />
          <button
            className="btn btn-icon sheet-close-btn"
            onClick={(e) => {
              e.stopPropagation();
              setPanelOpen(false);
            }}
            title="Fermer"
          >
            <X size={15} />
          </button>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${activeTab === 'purchases' ? 'active' : ''}`} onClick={() => setActiveTab('purchases')}>
            <ShoppingBag size={16} />
            <span>Achats</span>
          </button>
          <button className={`tab-btn ${activeTab === 'furniture' ? 'active' : ''}`} onClick={() => setActiveTab('furniture')}>
            <Sofa size={16} />
            <span>Atheth</span>
          </button>
          <button className={`tab-btn ${activeTab === 'customize' ? 'active' : ''}`} onClick={() => setActiveTab('customize')}>
            <Paintbrush size={16} />
            <span>Murs</span>
          </button>
          <button className={`tab-btn ${activeTab === 'cameras' ? 'active' : ''}`} onClick={() => setActiveTab('cameras')}>
            <Map size={16} />
            <span>Pièces</span>
          </button>
        </div>

        <div className="panel-body">
          {/* TAB 0: MES ACHATS (PHOTO -> 3D + TND TRACKER) */}
          {activeTab === 'purchases' && (
            <>
              <div className="purchase-summary">
                <div>
                  <div style={{ fontSize: 11, color: '#d8cfc2' }}>Total Dépensé (Réel)</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: '#ffd39b' }}>
                    {Math.round(purchases.reduce((s, p) => s + (Number(p.price) || 0), 0)).toLocaleString('fr-TN')} TND
                  </div>
                </div>
                <button className="btn active" onClick={() => setShowAddPurchase(true)}>
                  <Plus size={14} /> Ajouter
                </button>
              </div>

              {purchases.length === 0 ? (
                <div className="section-card" style={{ textAlign: 'center', padding: '18px 12px', gap: 10 }}>
                  <div style={{ fontSize: 28 }}>📸 🛋️</div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Aucun achat enregistré</div>
                  <div style={{ fontSize: 11.5, color: '#9aa8b4', lineHeight: 1.4 }}>
                    Prenez en photo ce que vous achetez pour El Ma9ar, entrez le prix (TND), et posez-le directement en 3D !
                  </div>
                  <button className="btn active" onClick={() => setShowAddPurchase(true)}>
                    <Plus size={14} /> Ajouter mon 1er achat
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {purchases.map((p) => (
                    <div className="purchase-card" key={p.id}>
                      {p.imageData ? (
                        <img src={p.imageData} alt={p.name} className="purchase-thumb" />
                      ) : (
                        <div className="purchase-thumb">📦</div>
                      )}
                      <div className="purchase-info">
                        <div className="purchase-name">{p.name}</div>
                        <div className="purchase-meta">
                          {p.category} • {p.date}
                        </div>
                        <div className="purchase-price">{Number(p.price).toLocaleString('fr-TN')} TND</div>
                      </div>
                      <button
                        className="btn teal active"
                        style={{ padding: '5px 8px', fontSize: 11 }}
                        onClick={() => {
                          managerRef.current?.startPlacement('custom_purchase', p);
                          if (window.innerWidth <= 768) setPanelOpen(false);
                        }}
                        title="Poser cet achat en 3D"
                      >
                        Poser 3D
                      </button>
                      <button
                        className="btn btn-icon danger"
                        style={{ padding: 5 }}
                        onClick={() => handleDeletePurchase(p.id)}
                        title="Supprimer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* TAB 1: FURNITURE CATALOG */}
          {activeTab === 'furniture' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#b4bec6' }}>Cliquez sur un meuble puis posez-le en 3D</span>
                <button
                  className={`btn ${snapGrid ? 'teal active' : ''}`}
                  style={{ padding: '4px 8px', fontSize: 11 }}
                  onClick={() => {
                    const next = !snapGrid;
                    setSnapGrid(next);
                    if (managerRef.current) managerRef.current.snapToGrid = next;
                  }}
                  title="Aligner sur la grille (25cm)"
                >
                  <Grid size={12} /> Grille
                </button>
              </div>

              <div className="cat-pills">
                {FURNITURE_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    className={`cat-pill ${category === c.id ? 'active' : ''}`}
                    onClick={() => setCategory(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="catalog-grid">
                {filteredCatalog.map((item) => (
                  <button
                    key={item.id}
                    className={`catalog-card ${placingType === item.id ? 'placing' : ''}`}
                    onClick={() => {
                      if (placingType === item.id) managerRef.current?.cancelPlacement();
                      else {
                        managerRef.current?.startPlacement(item.id);
                        if (window.innerWidth <= 768) setPanelOpen(false);
                      }
                    }}
                  >
                    <span className="catalog-emoji">{item.icon}</span>
                    <span className="catalog-name">{item.name}</span>
                  </button>
                ))}
              </div>

              <button
                className="btn danger"
                style={{ marginTop: 6, width: '100%' }}
                onClick={() => {
                  managerRef.current?.clearAllFurniture();
                  showToast('Tous les meubles ont été retirés.');
                }}
              >
                <Trash2 size={14} /> Vider tous les meubles
              </button>
            </>
          )}

          {/* TAB 2: CUSTOMIZE ARCHITECTURE */}
          {activeTab === 'customize' && (
            <>
              {/* Quick Style, Roof & Atmosphere controls for Mobile (also handy on desktop!) */}
              <div className="section-card mobile-only-section">
                <div className="section-title">Style, Toit & Ambiance</div>
                <div className="seg-group" style={{ flexWrap: 'wrap', gap: 5 }}>
                  {['raw', 'traditional', 'modern'].map((key) => (
                    <button
                      key={key}
                      className={`btn ${activePreset === key ? 'active' : ''}`}
                      onClick={() => handleApplyPreset(key)}
                    >
                      {key === 'raw' ? 'Borj Brut' : key === 'traditional' ? 'Dar Tounsia' : 'Moderne'}
                    </button>
                  ))}
                </div>
                <div className="seg-group" style={{ flexWrap: 'wrap', gap: 5 }}>
                  <button className={`btn teal ${roofMode === 'cutaway' ? 'active' : ''}`} onClick={() => handleRoof('cutaway')}>
                    Ouvert
                  </button>
                  <button className={`btn teal ${roofMode === 'beams' ? 'active' : ''}`} onClick={() => handleRoof('beams')}>
                    Poutres
                  </button>
                  <button className={`btn teal ${roofMode === 'full' ? 'active' : ''}`} onClick={() => handleRoof('full')}>
                    Toit
                  </button>
                  <button className={`btn ${timeOfDay === 'morning' ? 'active' : ''}`} onClick={() => handleTime('morning')}>
                    ☀️ Jour
                  </button>
                  <button className={`btn ${timeOfDay === 'night' ? 'active' : ''}`} onClick={() => handleTime('night')}>
                    🌙 Nuit
                  </button>
                </div>
                <div className="seg-group" style={{ flexWrap: 'wrap', gap: 5 }}>
                  <button className="btn" onClick={() => { setPanelOpen(false); handleStartCompare(); }}>
                    <SplitSquareHorizontal size={13} /> Avant/Après
                  </button>
                  <button className={`btn ${soundOn ? 'teal active' : ''}`} onClick={handleToggleSound}>
                    {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />} Son
                  </button>
                  <button className="btn" onClick={handleScreenshot}>
                    <Camera size={13} /> Capture
                  </button>
                </div>
              </div>

              <div className="section-card">
                <div className="section-title">Pièce à modifier</div>
                <select className="select-input" value={targetRoom} onChange={(e) => setTargetRoom(e.target.value)}>
                  <option value="all">Toutes les pièces du Borj</option>
                  {Object.values(ROOM_DEFINITIONS).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="section-card">
                <div className="section-title">
                  <span>Couleur des Murs</span>
                  <button
                    className={`btn ${rawMode ? 'active' : ''}`}
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={handleToggleRaw}
                  >
                    {rawMode ? 'Effet Brut: ON' : 'Effet Brut: OFF'}
                  </button>
                </div>
                <div className="swatch-row">
                  {WALL_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      className="swatch"
                      style={{ background: sw.hex }}
                      title={sw.name}
                      onClick={() => handleWallColor(sw.hex)}
                    />
                  ))}
                  <label className="color-picker-wrap" title="Couleur personnalisée">
                    <input type="color" onChange={(e) => handleWallColor(e.target.value)} />
                  </label>
                </div>
              </div>

              <div className="section-card">
                <div className="section-title">Revêtement du Sol</div>
                <div className="floor-grid">
                  {FLOOR_OPTIONS.map((fl) => (
                    <button key={fl.id} className="btn" onClick={() => handleFloorType(fl.id)}>
                      {fl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="section-card">
                <div className="section-title">Portes, Khzana & Volets</div>
                <div className="swatch-row">
                  {WOOD_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      className={`swatch ${woodworkColor === sw.hex ? 'active' : ''}`}
                      style={{ background: sw.hex }}
                      title={sw.name}
                      onClick={() => handleWoodwork(sw.hex)}
                    />
                  ))}
                  <label className="color-picker-wrap" title="Couleur personnalisée">
                    <input type="color" value={woodworkColor} onChange={(e) => handleWoodwork(e.target.value)} />
                  </label>
                </div>
              </div>

              <div className="section-card">
                <div className="section-title">Portail Principal (Entrée)</div>
                <div className="swatch-row">
                  {GATE_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      className={`swatch ${gateColor === sw.hex ? 'active' : ''}`}
                      style={{ background: sw.hex }}
                      title={sw.name}
                      onClick={() => handleGate(sw.hex)}
                    />
                  ))}
                  <label className="color-picker-wrap" title="Couleur personnalisée">
                    <input type="color" value={gateColor} onChange={(e) => handleGate(e.target.value)} />
                  </label>
                </div>
              </div>

              <div className="section-card">
                <div className="section-title">Portes Interactives & Construction</div>
                <div className="floor-grid">
                  <button
                    className="btn"
                    onClick={() => {
                      const open = managerRef.current?.borj.toggleInteractive('gate');
                      showToast(`Portail Bleu : ${open ? 'Ouvert' : 'Fermé'}`);
                    }}
                  >
                    <DoorOpen size={13} /> Portail Bleu
                  </button>
                  <button
                    className="btn"
                    onClick={() => {
                      const open = managerRef.current?.borj.toggleInteractive('mainDoor');
                      showToast(`Porte Verte : ${open ? 'Ouverte' : 'Fermée'}`);
                    }}
                  >
                    <DoorOpen size={13} /> Porte Verte
                  </button>
                  <button
                    className="btn"
                    onClick={() => {
                      const open = managerRef.current?.borj.toggleInteractive('khzana');
                      showToast(`Khzana : ${open ? 'Ouverte' : 'Fermée'}`);
                    }}
                  >
                    <DoorOpen size={13} /> Khzana
                  </button>
                  <button
                    className="btn teal active"
                    onClick={() => {
                      setActiveTab('furniture');
                      managerRef.current?.startPlacement('custom_wall');
                    }}
                  >
                    <BrickWall size={13} /> + Mur
                  </button>
                </div>
              </div>
            </>
          )}

          {/* TAB 3: CAMERA QUICK JUMPS */}
          {activeTab === 'cameras' && (
            <div className="room-list">
              <button className="btn room-btn" onClick={() => managerRef.current?.flyToView('overview')}>
                <Home size={15} color="#e09145" /> Vue Globale 3D (Tout le Borj)
              </button>
              <button className="btn room-btn" onClick={() => managerRef.current?.flyToView('plan')}>
                <Map size={15} color="#65b0e0" /> Vue Plan du Dessus (Satellite)
              </button>
              <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '4px 0' }} />
              {Object.values(ROOM_DEFINITIONS).map((r) => (
                <button
                  key={r.id}
                  className="btn room-btn"
                  onClick={() => {
                    managerRef.current?.flyToView(r.id);
                    if (window.innerWidth <= 768) setPanelOpen(false);
                  }}
                >
                  <Camera size={14} color="#4da39a" /> {r.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Thumb-Friendly Bottom Dock (shown on phones when sheet & walk mode are closed) */}
      {!panelOpen && !walkMode && !selectedItem && !compareBeforeImg && (
        <div className="mobile-bottom-dock">
          <button
            className="btn active"
            onClick={() => {
              setActiveTab('purchases');
              setPanelOpen(true);
            }}
          >
            <ShoppingBag size={15} /> Achats
          </button>
          <button
            className="btn"
            onClick={() => {
              setActiveTab('furniture');
              setPanelOpen(true);
            }}
          >
            <Sofa size={15} /> Atheth
          </button>
          <button
            className="btn"
            onClick={() => {
              setActiveTab('customize');
              setPanelOpen(true);
            }}
          >
            <Paintbrush size={15} /> Murs
          </button>
          <button
            className="btn"
            onClick={() => {
              setActiveTab('cameras');
              setPanelOpen(true);
            }}
          >
            <Map size={15} /> Pièces
          </button>
        </div>
      )}

      {/* Active Placement Banner (with 1-tap mobile Confirm & Rotate buttons!) */}
      {placingType && (
        <div className="status-banner">
          <span>
            <strong>{placingLabel || FURNITURE_CATALOG.find((c) => c.id === placingType)?.name}</strong>
          </span>
          <div className="seg-group">
            <button className="btn" style={{ padding: '5px 8px' }} onClick={() => managerRef.current?.rotateGhost(Math.PI / 4)} title="Tourner (R)">
              <RotateCw size={13} /> Tourner
            </button>
            <button className="btn active" style={{ padding: '5px 10px' }} onClick={() => managerRef.current?.confirmPlacementAtGhost()}>
              ✅ Poser ici
            </button>
            <button className="btn btn-icon" onClick={() => managerRef.current?.cancelPlacement()} title="Annuler (Échap)">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Walk Mode HUD (1st-Person / 3rd-Person Character + Door Prompt + Mobile Joystick + Mini-Map!) */}
      {walkMode && (
        <>
          {!thirdPerson && <div className="crosshair" />}

          {lookedDoor && (
            <button
              className="door-interact-prompt"
              onClick={() => managerRef.current?.interactWithLookedDoor()}
            >
              <DoorOpen size={15} /> [E] / Clic : Ouvrir / Fermer {lookedDoor.label}
            </button>
          )}

          <MobileJoystick onChange={(x, y) => managerRef.current?.setJoystickInput(x, y)} />

          <div className="walk-room-badge">
            <div className="walk-room-name">📍 {walkTelemetry.room}</div>
            <div className="walk-controls-hint">
              {pointerLocked ? 'Souris verrouillée (Échap pour libérer)' : 'Cliquez sur l’écran pour regarder 360°'} •{' '}
              <strong>ZQSD / WASD</strong> Marcher • <strong>Shift</strong> Courir • <strong>E</strong> Ouvrir Porte •{' '}
              <strong>V</strong> {thirdPerson ? '1ère pers.' : '3ème pers.'} • <strong>F</strong> Lampe
            </div>
          </div>

          <div className="walk-bottom-bar">
            <button
              className="btn teal active"
              onClick={() => {
                const ok = managerRef.current?.interactWithLookedDoor();
                if (!ok) showToast('Approchez-vous d’une porte ou du portail !');
              }}
              title="Ouvrir/Fermer la porte devant vous (E)"
            >
              <DoorOpen size={14} /> Porte
            </button>
            <button
              className={`btn ${thirdPerson ? 'active' : ''}`}
              onClick={() => managerRef.current?.setThirdPerson(!thirdPerson)}
              title="Basculer Vue 1ère Personne / 3ème Personne (V)"
            >
              <User size={14} /> {thirdPerson ? '3ème Pers.' : '1ère Pers.'}
            </button>
            <button
              className={`btn ${flashlightOn ? 'active' : ''}`}
              onClick={() => managerRef.current?.toggleFlashlight()}
              title="Allumer/Éteindre la lampe torche (F)"
            >
              <Flashlight size={14} /> Lampe
            </button>
            <div className="divider-v" />
            {[
              { id: 'hall', label: 'Hall' },
              { id: 'bedroom', label: 'Qa3da & TV ⭐' },
              { id: 'tealRoom', label: 'Menthe' },
              { id: 'salon', label: 'Bit Essala' },
              { id: 'kitchen', label: 'Hammam' },
              { id: 'courtyard', label: 'Cour' },
            ].map((tp) => (
              <button
                key={tp.id}
                className="btn"
                style={{ padding: '5px 8px', fontSize: 11.5 }}
                onClick={() => managerRef.current?.teleportCharacter(tp.id)}
              >
                {tp.label}
              </button>
            ))}
            <div className="divider-v" />
            <button className="btn danger" onClick={handleToggleWalk}>
              Quitter
            </button>
          </div>

          {/* Live Floor-Plan Mini-Map Radar */}
          <div className="minimap-card">
            <span className="minimap-label">Plan — El Ma9ar</span>
            <svg viewBox="-7.6 -8.6 15.6 19.2" width="138" height="156" style={{ background: '#0e1318', borderRadius: 8 }}>
              {/* Courtyard & Garden */}
              <rect x="-2.2" y="2.6" width="9.7" height="7.6" fill="#233326" stroke="#3c5240" strokeWidth="0.18" />
              <rect x="4.2" y="-8.2" width="3.3" height="10.8" fill="#262d35" stroke="#3f4a56" strokeWidth="0.18" />
              {/* Rooms */}
              <rect x="-6.8" y="-6.2" width="2.6" height="3.4" fill="#3a5954" stroke="#85b5ad" strokeWidth="0.2" />
              <rect x="-4.2" y="-7.0" width="4.0" height="4.2" fill="#3b4550" stroke="#9aa8b8" strokeWidth="0.2" />
              <rect x="-6.8" y="-2.8" width="3.6" height="3.6" fill="#3b4550" stroke="#9aa8b8" strokeWidth="0.2" />
              <rect x="-5.6" y="0.8" width="2.4" height="2.6" fill="#36424d" stroke="#879ab0" strokeWidth="0.2" />
              <rect x="-3.2" y="-2.8" width="7.4" height="5.4" fill="#46525e" stroke="#c7d2de" strokeWidth="0.22" />
              {/* Ses wall */}
              <line x1="-3.05" y1="0.85" x2="0.35" y2="0.85" stroke="#e09145" strokeWidth="0.25" />
              {/* Big Tree */}
              <circle cx="2.6" cy="7.0" r="1.2" fill="#3f6e34" opacity="0.85" />
              {/* Character Position + View Direction Arrow */}
              <g transform={`translate(${walkTelemetry.x}, ${walkTelemetry.z}) rotate(${(-walkTelemetry.yaw * 180) / Math.PI})`}>
                <polygon points="0,-1.25 -0.65,0.65 0,0.3 0.65,0.65" fill="#f59e0b" stroke="#fff" strokeWidth="0.15" />
              </g>
            </svg>
          </div>
        </>
      )}

      {/* Bottom Selected Furniture Inspector */}
      {selectedItem && !walkMode && (
        <div className="inspector-bar">
          <span className="inspector-title">
            {selectedItem.customConfig
              ? `🛍️ ${selectedItem.customConfig.name} (${selectedItem.customConfig.price} TND)`
              : `${selectedDef?.icon} ${selectedDef?.name}`}
          </span>

          <div className="divider-v" />

          <div className="seg-group">
            <button className="btn" onClick={() => managerRef.current?.rotateSelected(-Math.PI / 4)} title="Tourner -45°">
              <RotateCcw size={14} /> -45°
            </button>
            <button className="btn" onClick={() => managerRef.current?.rotateSelected(Math.PI / 4)} title="Tourner +45°">
              <RotateCw size={14} /> +45°
            </button>
          </div>

          <div className="range-wrap">
            <span>Taille</span>
            <input
              type="range"
              min="0.6"
              max="1.5"
              step="0.05"
              value={selectedItem.scale}
              onChange={(e) => managerRef.current?.setSelectedScale(parseFloat(e.target.value))}
            />
            <span>{Math.round(selectedItem.scale * 100)}%</span>
          </div>

          <div className="swatch-row">
            {ITEM_SWATCHES.map((hex) => (
              <button
                key={hex}
                className={`swatch ${selectedItem.color === hex ? 'active' : ''}`}
                style={{ background: hex, width: 22, height: 22 }}
                onClick={() => managerRef.current?.setSelectedColor(hex)}
              />
            ))}
            <label className="color-picker-wrap" style={{ width: 22, height: 22 }}>
              <input
                type="color"
                value={selectedItem.color}
                onChange={(e) => managerRef.current?.setSelectedColor(e.target.value)}
              />
            </label>
          </div>

          {selectedItem.type === 'wall_art' && (
            <>
              <button className="btn teal active" onClick={() => artInputRef.current?.click()} title="Mettre votre propre image sur le tableau">
                <ImagePlus size={14} /> Ma Photo
              </button>
              <input ref={artInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleArtImageUpload} />
            </>
          )}

          <div className="divider-v" />

          <button className="btn" onClick={() => managerRef.current?.duplicateSelected()} title="Dupliquer">
            <Copy size={14} />
          </button>
          <button className="btn danger" onClick={() => managerRef.current?.deleteSelected()} title="Supprimer (Suppr)">
            <Trash2 size={14} />
          </button>
        </div>
      )}

      {/* Avant / Après Split-Screen Comparison Overlay */}
      {compareBeforeImg && (
        <div
          className="compare-overlay"
          onPointerMove={(e) => {
            if (e.buttons === 1 || e.pointerType === 'touch') {
              const pct = Math.max(2, Math.min(98, (e.clientX / window.innerWidth) * 100));
              setCompareSplit(pct);
            }
          }}
          onPointerDown={(e) => {
            const pct = Math.max(2, Math.min(98, (e.clientX / window.innerWidth) * 100));
            setCompareSplit(pct);
          }}
        >
          <div className="compare-before-wrap" style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}>
            <img src={compareBeforeImg} alt="Avant Rénovation (Borj Brut)" />
          </div>
          <div className="compare-divider" style={{ left: `${compareSplit}%` }}>
            <div className="compare-handle">⇆</div>
          </div>
          <div className="compare-tag" style={{ left: 20 }}>
            AVANT (Borj Brut)
          </div>
          <div className="compare-tag" style={{ right: 20, borderColor: '#4da39a', color: '#a7f3ea' }}>
            APRÈS (Votre Projet)
          </div>
          <div className="compare-close-bar" onPointerDown={(e) => e.stopPropagation()}>
            <button className="btn active" onClick={() => setCompareBeforeImg(null)}>
              <X size={15} /> Fermer Comparaison
            </button>
          </div>
        </div>
      )}

      {/* Real Reference Photos & Plan Modal */}
      {showRefs && <ReferenceModal onClose={() => setShowRefs(false)} />}

      {/* TND Renovation Budget Estimator Modal */}
      {showBudget && (
        <BudgetModal
          roomStyles={roomStyles}
          rawMode={rawMode}
          items={managerRef.current?.serializeItems() || []}
          purchases={purchases}
          onClose={() => setShowBudget(false)}
        />
      )}

      {/* Add Purchase (Photo -> 3D + TND Expense) Modal */}
      {showAddPurchase && (
        <AddPurchaseModal
          onSaveAndPlace={handleSavePurchase}
          onClose={() => setShowAddPurchase(false)}
        />
      )}

      {/* Toast Notification */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
