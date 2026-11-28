import React from 'react';
import { BookOpen, Layers, Sparkles, GraduationCap } from 'lucide-react';

export default function Navbar({
  subjects,
  selectedSubject,
  onSelectSubject,
  onGoHome,
  loadingSubjects,
}) {
  return (
    <header className="mac-glass-nav no-print">
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        {/* Top Header Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '52px',
            borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
            fontSize: '13px',
            color: 'var(--apple-text-secondary)',
          }}
        >
          {/* Logo & Main Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={onGoHome}
              style={{
                background: 'none',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                color: 'var(--apple-text-primary)',
                fontWeight: 'bold',
                fontSize: '15px',
                padding: '4px 0',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #0071E3, #2563EB)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  boxShadow: '0 2px 8px rgba(0, 113, 227, 0.28)',
                }}
              >
                <GraduationCap size={18} />
              </div>
              <span style={{ letterSpacing: '-0.2px' }}>سامانه تست‌های آموزشی کنکور</span>
            </button>
          </div>

          {/* Right Meta Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12.5px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                background: 'rgba(40, 205, 65, 0.12)',
                color: 'var(--apple-green-text)',
                fontWeight: 'bold',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: 'var(--apple-green)',
                }}
              />
              متصل به PostgreSQL
            </span>
            <span style={{ color: 'var(--apple-text-tertiary)' }}>پایه دهم • یازدهم • دوازدهم • جامع</span>
          </div>
        </div>

        {/* Subjects Navigation Bar (منوی درس‌ها) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            gap: '8px',
            overflowX: 'auto',
            padding: '10px 0',
            scrollbarWidth: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--apple-text-secondary)',
              fontSize: '13.5px',
              marginLeft: '12px',
              fontWeight: 'bold',
              flexShrink: 0,
            }}
          >
            <Layers size={16} color="var(--apple-blue)" />
            <span>درس‌ها:</span>
          </div>

          {loadingSubjects ? (
            <div style={{ display: 'flex', gap: '8px' }}>
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  style={{
                    width: '80px',
                    height: '34px',
                    borderRadius: '8px',
                    background: 'rgba(0, 0, 0, 0.05)',
                  }}
                  className="animate-pulse-subtle"
                />
              ))}
            </div>
          ) : (
            subjects.map((sub) => {
              const isSelected = selectedSubject?.id === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => onSelectSubject(sub)}
                  style={{
                    border: 'none',
                    borderRadius: '8px',
                    padding: '6px 16px',
                    fontFamily: 'inherit',
                    fontSize: '14.5px',
                    fontWeight: isSelected ? 'bold' : 'normal',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                    background: isSelected ? 'var(--apple-blue)' : 'transparent',
                    color: isSelected ? '#FFFFFF' : 'var(--apple-text-primary)',
                    boxShadow: isSelected ? '0 2px 8px rgba(0, 113, 227, 0.28)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  <span>{sub.name}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </header>
  );
}
