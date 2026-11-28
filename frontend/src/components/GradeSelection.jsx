import React, { useEffect, useState } from 'react';
import { GraduationCap, ArrowLeft, BookOpen, Sparkles, Layers, BookMarked } from 'lucide-react';
import { fetchGradesForSubject } from '../api/quizApi';

const GRADE_DETAILS = {
  '10th': {
    badge: 'پایه دهم',
    desc: 'مباحث و مفاهیم پایه‌ای سال دهم به همراه تست‌های تفکیکی و طبقه‌بندی شده.',
    color: '#0071E3',
    bgSoft: 'rgba(0, 113, 227, 0.08)',
  },
  '11th': {
    badge: 'پایه یازدهم',
    desc: 'آزمون‌ها و سؤالات تستی تخصصی سال یازدهم جهت ارتقای تسلط مفهومی.',
    color: '#34C759',
    bgSoft: 'rgba(52, 199, 89, 0.10)',
  },
  '12th': {
    badge: 'پایه دوازدهم',
    desc: 'سؤالات نهایی و کنکوری سال دوازدهم همگام با بودجه‌بندی آزمون‌های سراسری.',
    color: '#AF52DE',
    bgSoft: 'rgba(175, 82, 222, 0.09)',
  },
  'comprehensive': {
    badge: 'جامع کنکور',
    desc: 'بانک تست‌های جامع و شبیه‌ساز کنکور سراسری با پاسخنامه تشریحی و کلیدی.',
    color: '#FF9500',
    bgSoft: 'rgba(255, 149, 0, 0.10)',
  },
};

export default function GradeSelection({
  subject,
  onSelectGrade,
}) {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!subject?.id) return;
    setLoading(true);
    setError(null);
    fetchGradesForSubject(subject.id)
      .then((data) => {
        setGrades(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load grades:', err);
        setError('خطا در بارگذاری پایه‌های تحصیلی.');
        setLoading(false);
      });
  }, [subject?.id]);

  return (
    <div className="animate-fade-in-up" style={{ padding: '32px 0 60px' }}>
      {/* Subject Header Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '28px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--apple-blue)',
              fontSize: '13px',
              fontWeight: 'bold',
              background: 'var(--apple-blue-soft)',
              padding: '4px 14px',
              borderRadius: '20px',
              marginBottom: '10px',
            }}
          >
            <Sparkles size={14} />
            <span>درس منتخب: {subject?.name || '—'}</span>
          </div>
          <h1
            style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: 'var(--apple-text-primary)',
              marginBottom: '6px',
            }}
          >
            انتخاب پایه تحصیلی — {subject?.name}
          </h1>
          <p style={{ color: 'var(--apple-text-secondary)', fontSize: '15px' }}>
            برای مشاهده کتاب‌ها و تست‌های مربوطه، پایه تحصیلی مورد نظر خود را انتخاب نمایید:
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '12px',
            border: '1px solid var(--apple-border)',
            boxShadow: 'var(--apple-shadow-subtle)',
            fontSize: '13.5px',
            color: 'var(--apple-text-secondary)',
          }}
        >
          <Layers size={17} color="var(--apple-blue)" />
          <span>تعداد پایه‌های فعال:</span>
          <strong style={{ color: 'var(--apple-text-primary)', fontSize: '15px' }}>
            {grades.length || 4} پایه
          </strong>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '22px',
          }}
        >
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="grade-card animate-pulse-subtle"
              style={{
                height: '210px',
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid var(--apple-border)',
              }}
            />
          ))}
        </div>
      ) : error ? (
        <div
          style={{
            padding: '36px',
            textAlign: 'center',
            background: '#FFF5F5',
            borderRadius: '14px',
            border: '1px solid var(--apple-red-border)',
            color: 'var(--apple-red-text)',
          }}
        >
          <p>{error}</p>
        </div>
      ) : (
        /* 4 Clean Grade Cards */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '22px',
          }}
        >
          {grades.map((grade) => {
            const meta = GRADE_DETAILS[grade.slug] || {
              badge: `پایه ${grade.name}`,
              desc: 'مجموعه کتاب‌ها و آزمون‌های طبقه‌بندی شده.',
              color: '#0071E3',
              bgSoft: 'rgba(0, 113, 227, 0.08)',
            };

            return (
              <div
                key={grade.id}
                onClick={() => onSelectGrade(grade)}
                className="grade-card"
                style={{
                  background: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid var(--apple-border)',
                  padding: '26px 24px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                  boxShadow: 'var(--apple-shadow-subtle)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 12px 28px rgba(0, 0, 0, 0.08)';
                  e.currentTarget.style.borderColor = meta.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--apple-shadow-subtle)';
                  e.currentTarget.style.borderColor = 'var(--apple-border)';
                }}
              >
                {/* Top Accent Strip */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    left: 0,
                    height: '4px',
                    background: meta.color,
                  }}
                />

                <div>
                  {/* Top Badge and Icon */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '16px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '12.5px',
                        fontWeight: 'bold',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        background: meta.bgSoft,
                        color: meta.color,
                      }}
                    >
                      {meta.badge}
                    </span>

                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: meta.bgSoft,
                        color: meta.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <GraduationCap size={20} />
                    </div>
                  </div>

                  {/* Grade Title */}
                  <h2
                    style={{
                      fontSize: '22px',
                      fontWeight: 'bold',
                      color: 'var(--apple-text-primary)',
                      marginBottom: '8px',
                    }}
                  >
                    {grade.name}
                  </h2>

                  {/* Description */}
                  <p
                    style={{
                      fontSize: '14px',
                      color: 'var(--apple-text-secondary)',
                      lineHeight: '1.65',
                      marginBottom: '18px',
                      minHeight: '44px',
                    }}
                  >
                    {meta.desc}
                  </p>
                </div>

                {/* Footer with Book Count and Action Link */}
                <div
                  style={{
                    borderTop: '1px solid rgba(0, 0, 0, 0.06)',
                    paddingTop: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontSize: '13px',
                      color: 'var(--apple-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <BookOpen size={15} color={meta.color} />
                    <span>{grade.books_count !== undefined ? `${grade.books_count} کتاب` : '۲ کتاب'}</span>
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      color: meta.color,
                      fontSize: '13.5px',
                      fontWeight: 'bold',
                    }}
                  >
                    <span>مشاهده کتاب‌ها</span>
                    <ArrowLeft size={15} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
