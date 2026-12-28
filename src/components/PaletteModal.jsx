import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, Shuffle, RotateCcw } from 'lucide-react';
import { FEATURED_THEMES, PRESET_THEMES, THEME_FAMILIES } from '../themePresets';

export default function PaletteModal({
  currentColor,
  onSelectColor,
  isRandomActive,
  onToggleRandom,
  onRollDice,
  t
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const colorInputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCustomColorChange = (e) => {
    onSelectColor(e.target.value);
  };

  const activePreset = PRESET_THEMES.find(
    (item) => item.hex.toLowerCase() === (currentColor || '').toLowerCase()
  );
  const isDefaultRed = (currentColor || '').toLowerCase() === '#c32026';

  return (
    <div style={{ position: 'relative' }} ref={containerRef}>
      <button
        type="button"
        className="top-control-btn circle"
        onClick={() => setIsOpen(!isOpen)}
        title="Paleta de Cores"
        aria-label="Paleta de Cores"
      >
        <Palette size={20} strokeWidth={2.2} />
      </button>

      {isOpen && (
        <div className="popover-dropdown palette-popover">
          <div className="palette-header-bar">
            <div>
              <div className="palette-section-title" style={{ marginBottom: 2 }}>
                {t.preset_themes}
              </div>
              <div className="palette-active-caption">
                {activePreset ? activePreset.name : currentColor.toUpperCase()}
              </div>
            </div>

            {!isDefaultRed && (
              <button
                type="button"
                className="palette-reset-btn"
                onClick={() => onSelectColor('#c32026')}
                title="Repor cor oficial do SERNIC"
              >
                <RotateCcw size={12} />
                <span>Padrão</span>
              </button>
            )}
          </div>

          <div className="palette-featured-row">
            {FEATURED_THEMES.map((item) => {
              const isSelected = currentColor.toLowerCase() === item.hex.toLowerCase();
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`palette-featured-chip ${isSelected ? 'active' : ''}`}
                  onClick={() => onSelectColor(item.hex)}
                  title={item.name}
                >
                  <span className="palette-featured-dot" style={{ backgroundColor: item.hex }} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <hr className="palette-divider" />

          <div className="palette-families-list">
            {THEME_FAMILIES.map((family) => (
              <div key={family.id} className="palette-family-row">
                <span className="palette-family-label">{family.label}</span>
                <div className="palette-family-swatches">
                  {family.colors.map((theme) => {
                    const isSelected = currentColor.toLowerCase() === theme.hex.toLowerCase();
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        className={`palette-swatch-btn ${isSelected ? 'active' : ''}`}
                        style={{ backgroundColor: theme.hex, color: theme.hex }}
                        onClick={() => onSelectColor(theme.hex)}
                        title={theme.name}
                        aria-label={theme.name}
                      >
                        {isSelected && <Check size={13} color="#ffffff" strokeWidth={3} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <hr className="palette-divider" />

          <div className="palette-section-title" style={{ marginBottom: 10 }}>
            {t.custom_color}
          </div>

          <div className="custom-color-row" onClick={() => colorInputRef.current && colorInputRef.current.click()}>
            <div
              className="custom-color-preview-box"
              style={{ backgroundColor: currentColor }}
              title="Clique para escolher uma cor personalizada"
            >
              <input
                ref={colorInputRef}
                type="color"
                value={currentColor}
                onChange={handleCustomColorChange}
              />
            </div>
            <div className="custom-color-meta">
              <span className="custom-color-label">{t.choose_color}</span>
              <code className="custom-color-hex">{(currentColor || '#c32026').toUpperCase()}</code>
            </div>
          </div>

          <hr className="palette-divider" />

          <div className="random-colors-row">
            <div
              className={`random-colors-info ${isRandomActive ? 'random-active' : ''}`}
              onClick={onRollDice}
              title="Sortear uma cor agora"
            >
              <span className="palette-shuffle-badge">
                <Shuffle size={15} />
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.25 }}>
                <span>{t.random_colors}</span>
                <span style={{ fontSize: '0.72rem', color: isRandomActive ? '#16a34a' : '#64748b', fontWeight: 500 }}>
                  {isRandomActive ? 'A alternar a cada 7s' : 'Troca automática a cada 7s'}
                </span>
              </div>
            </div>

            <label className="switch-control" title="Activar/Desactivar Cores Aleatórias">
              <input
                type="checkbox"
                checked={isRandomActive}
                onChange={(e) => onToggleRandom(e.target.checked)}
              />
              <span className="switch-slider" />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
