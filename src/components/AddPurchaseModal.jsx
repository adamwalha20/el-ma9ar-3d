import React, { useRef, useState } from 'react';
import { X, Camera, ShoppingBag, Sparkles, KeyRound, CheckCircle2, Loader2 } from 'lucide-react';
import { generate3DFromPhoto, getSavedGeminiKey, saveGeminiKey } from '../services/gemini3d.js';

const SHAPE_PRESETS = [
  { id: 'box', label: '📦 Meuble 3D', w: 1.2, h: 0.95, d: 0.7 },
  { id: 'cutout', label: '🧍 Silhouette 3D', w: 0.9, h: 1.15, d: 0.1 },
  { id: 'rug', label: '🧶 Tapis / Sol', w: 2.0, h: 0.04, d: 1.4 },
  { id: 'frame', label: '🖼️ Tableau Mural', w: 1.05, h: 0.75, d: 0.08 },
];

function compressImageFile(file, maxDim = 512) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function AddPurchaseModal({ onSaveAndPlace, onClose }) {
  const fileRef = useRef(null);
  const camRef = useRef(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Meuble');
  const [shape, setShape] = useState('box');
  const [width, setWidth] = useState(1.2);
  const [height, setHeight] = useState(0.95);
  const [depth, setDepth] = useState(0.7);
  const [imageData, setImageData] = useState(null);

  // Gemini AI 3D Sculptor state
  const [aiParts, setAiParts] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [apiKey, setApiKey] = useState(() => getSavedGeminiKey());
  const [error, setError] = useState('');

  const handleSelectShape = (s) => {
    setShape(s.id);
    setWidth(s.w);
    setHeight(s.h);
    setDepth(s.d);
  };

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 512);
      setImageData(compressed);
      setAiParts(null);
      setError('');
    } catch {
      setError('Impossible de lire cette image.');
    }
    e.target.value = '';
  };

  const handleGenerateWithGemini = async () => {
    if (!imageData) {
      setError('Ajoutez d’abord une photo de l’article.');
      return;
    }
    setAiLoading(true);
    setError('');
    try {
      if (apiKey.trim()) saveGeminiKey(apiKey.trim());
      const blueprint = await generate3DFromPhoto({
        imageDataUrl: imageData,
        hintName: name,
        userApiKey: apiKey.trim(),
      });
      setAiParts(blueprint.parts);
      if (!name.trim() && blueprint.name) setName(blueprint.name);
      if (blueprint.category) setCategory(blueprint.category);
      if (blueprint.width) setWidth(Number(blueprint.width).toFixed(2));
      if (blueprint.height) setHeight(Number(blueprint.height).toFixed(2));
      if (blueprint.depth) setDepth(Number(blueprint.depth).toFixed(2));
      setShowKeyBox(false);
    } catch (err) {
      if (err.message === 'NEED_API_KEY') {
        setShowKeyBox(true);
        setError('Entrez votre clé API Gemini (gratuite) ci-dessous pour générer le modèle 3D.');
      } else {
        setError(err.message || 'Erreur lors de la génération 3D avec Gemini.');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (placeNow) => {
    const cleanName = name.trim();
    const numericPrice = parseFloat(price) || 0;
    if (!cleanName) {
      setError('Donnez un nom à votre achat (ex: Fauteuil, Table, Tapis...).');
      return;
    }
    const purchase = {
      id: `buy_${Date.now()}`,
      name: cleanName,
      price: numericPrice,
      category,
      date: new Date().toLocaleDateString('fr-TN'),
      shape,
      width: Number(width) || 1.0,
      height: Number(height) || 1.0,
      depth: Number(depth) || 0.6,
      imageData,
      aiParts: aiParts || null,
      color: '#6b6257',
    };
    onSaveAndPlace(purchase, placeNow);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ width: 'min(540px, 95vw)' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={18} color="#e09145" />
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>Nouvel Achat → Modèle 3D (Gemini AI)</div>
              <div style={{ fontSize: 12, color: '#9aa8b4' }}>
                Photographiez votre achat : Gemini sculpte le modèle 3D & suit le prix en TND
              </div>
            </div>
          </div>
          <button className="btn btn-icon" onClick={onClose} title="Fermer">
            <X size={18} />
          </button>
        </div>

        <div className="purchase-form">
          {/* Photo Upload / Direct Rear Camera Capture */}
          <div className="photo-dropzone" onClick={() => fileRef.current?.click()}>
            {imageData ? (
              <img src={imageData} alt="Aperçu achat" className="photo-preview" />
            ) : (
              <div className="photo-placeholder">
                <Camera size={28} color="#e09145" />
                <span>Photo de l'article → Modèle 3D</span>
                <small>Prenez une photo puis cliquez sur "Générer 3D avec Gemini"</small>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
            <input ref={camRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handlePhoto} />
          </div>

          <div className="floor-grid">
            <button type="button" className="btn" onClick={() => camRef.current?.click()}>
              <Camera size={14} /> Caméra
            </button>
            <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
              🖼️ Galerie
            </button>
          </div>

          {/* GEMINI AI 3D GENERATION CTA */}
          <div className="section-card" style={{ borderColor: aiParts ? 'rgba(77,163,154,0.65)' : 'rgba(224,145,69,0.45)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <button
                type="button"
                className={`btn ${aiParts ? 'teal active' : 'active'}`}
                style={{ flex: 1 }}
                disabled={!imageData || aiLoading}
                onClick={handleGenerateWithGemini}
              >
                {aiLoading ? (
                  <>
                    <Loader2 size={15} className="spin-icon" /> Gemini sculpte le modèle 3D...
                  </>
                ) : aiParts ? (
                  <>
                    <CheckCircle2 size={15} /> Modèle 3D Gemini prêt ({aiParts.length} pièces) — Régénérer
                  </>
                ) : (
                  <>
                    <Sparkles size={15} /> Générer Modèle 3D avec Gemini AI
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-icon"
                onClick={() => setShowKeyBox((v) => !v)}
                title="Configurer clé API Gemini"
              >
                <KeyRound size={15} />
              </button>
            </div>

            {showKeyBox && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                <label style={{ fontSize: 11.5, color: '#b4bec6' }}>
                  Clé API Gemini (gratuite sur{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#65b0e0' }}
                  >
                    aistudio.google.com/apikey
                  </a>
                  ) — sauvegardée localement sur votre appareil :
                </label>
                <input
                  type="password"
                  className="text-input"
                  placeholder="AIzaSy..."
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    saveGeminiKey(e.target.value);
                  }}
                />
              </div>
            )}
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label>Nom de l'achat *</label>
              <input
                type="text"
                className="text-input"
                placeholder="ex: Canapé Bleu, TV 55p..."
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Prix payé (TND) *</label>
              <input
                type="number"
                min="0"
                step="1"
                className="text-input"
                placeholder="ex: 450"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label>Catégorie</label>
            <select className="select-input" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Meuble">🛋️ Meuble / Atheth</option>
              <option value="Déco">🖼️ Décoration & Tapis</option>
              <option value="Électroménager">🧊 Électroménager</option>
              <option value="Matériaux">🧱 Matériaux & Travaux</option>
              <option value="Jardin">🌿 Cour & Jarda</option>
            </select>
          </div>

          {!aiParts && (
            <>
              <div className="form-field">
                <label>Mode sans IA (Forme Photo 3D)</label>
                <div className="floor-grid">
                  {SHAPE_PRESETS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`btn ${shape === s.id ? 'active' : ''}`}
                      onClick={() => handleSelectShape(s)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row-3">
                <div className="form-field">
                  <label>Largeur (m)</label>
                  <input type="number" step="0.1" min="0.2" max="5" className="text-input" value={width} onChange={(e) => setWidth(e.target.value)} />
                </div>
                {shape !== 'rug' && (
                  <div className="form-field">
                    <label>Hauteur (m)</label>
                    <input type="number" step="0.1" min="0.2" max="3.2" className="text-input" value={height} onChange={(e) => setHeight(e.target.value)} />
                  </div>
                )}
                {(shape === 'box' || shape === 'rug') && (
                  <div className="form-field">
                    <label>Profond. (m)</label>
                    <input type="number" step="0.1" min="0.2" max="4" className="text-input" value={depth} onChange={(e) => setDepth(e.target.value)} />
                  </div>
                )}
              </div>
            </>
          )}

          {error && <div className="form-error">{error}</div>}

          <div className="form-actions">
            <button type="button" className="btn" onClick={() => handleSubmit(false)}>
              Juste enregistrer
            </button>
            <button type="button" className="btn active" onClick={() => handleSubmit(true)}>
              <Sparkles size={14} /> {aiParts ? 'Poser Modèle Gemini 3D' : 'Créer & Poser en 3D'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
