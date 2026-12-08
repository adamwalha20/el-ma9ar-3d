import React, { useEffect, useState } from 'react';
import { X, Map, Images } from 'lucide-react';

export default function ReferenceModal({ onClose }) {
  const [manifest, setManifest] = useState({ plan: '/reference/plan.jpg', images: [] });
  const [activeImg, setActiveImg] = useState(null);

  useEffect(() => {
    fetch('/reference/manifest.json')
      .then((r) => r.json())
      .then((data) => setManifest(data))
      .catch(() => {});
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Images size={18} color="#e09145" />
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>Photos Réelles & Plan — El Ma9ar</div>
              <div style={{ fontSize: 12, color: '#9aa8b4' }}>
                Comparez votre modèle 3D avec les vraies photos du borj ({manifest.images.length} photos + plan)
              </div>
            </div>
          </div>
          <button className="btn btn-icon" onClick={onClose} title="Fermer">
            <X size={18} />
          </button>
        </div>

        <div className="modal-grid">
          <div className="ref-thumb" onClick={() => setActiveImg(manifest.plan)}>
            <img src={manifest.plan} alt="Plan satellite du Borj" />
            <span className="ref-badge">
              <Map size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Plan du Borj
            </span>
          </div>

          {manifest.images.map((src, idx) => (
            <div className="ref-thumb" key={src} onClick={() => setActiveImg(src)}>
              <img src={src} alt={`Photo Borj ${idx + 1}`} loading="lazy" />
              <span className="ref-badge">Photo #{idx + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {activeImg && (
        <div className="lightbox" onClick={() => setActiveImg(null)}>
          <img src={activeImg} alt="Aperçu agrandi" />
        </div>
      )}
    </div>
  );
}
