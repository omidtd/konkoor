import React from 'react';
import { BookMarked, ArrowLeft, ArrowRight, HelpCircle, Sparkles, BookOpen, Clock, FileText } from 'lucide-react';

export default function BookSelection({
  subject,
  grade,
  books,
  loading,
  onSelectBook,
  onBackToGrades,
}) {
  return (
    <div className="animate-fade-in-up" style={{ padding: '32px 0 60px' }}>
      {/* Top Breadcrumb & Back Navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <button
          onClick={onBackToGrades}
          className="mac-btn-secondary"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13.5px',
            cursor: 'pointer',
          }}
        >
          <ArrowRight size={16} />
          <span>بازگشت به انتخاب پایه</span>
        </button>

        {/* Breadcrumb pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: 'var(--apple-text-secondary)',
          }}
        >
          <span style={{ fontWeight: 'bold', color: 'var(--apple-text-primary)' }}>{subject?.name}</span>
          <span>›</span>
          <span
            style={{
              padding: '2px 10px',
              borderRadius: '12px',
              background: 'var(--apple-blue-soft)',
              color: 'var(--apple-blue)',
              fontWeight: 'bold',
            }}
          >
            پایه {grade?.name}
          </span>
        </div>
      </div>

      {/* Header Info */}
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
          <h1
            style={{
              fontSize: '26px',
              fontWeight: 'bold',
              color: 'var(--apple-text-primary)',
              marginBottom: '6px',
            }}
          >
            کتاب‌های {subject?.name} — پایه {grade?.name}
          </h1>
          <p style={{ color: 'var(--apple-text-secondary)', fontSize: '15px' }}>
            برای بررسی سؤالات و تست‌های استاندارد با پاسخنامه تشریحی، کتاب مورد نظر را انتخاب نمایید:
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: '#FFFFFF',
            padding: '9px 16px',
            borderRadius: '12px',
            border: '1px solid var(--apple-border)',
            boxShadow: 'var(--apple-shadow-subtle)',
            fontSize: '13px',
            color: 'var(--apple-text-secondary)',
          }}
        >
          <BookOpen size={16} color="var(--apple-blue)" />
          <span>تعداد کتاب‌های این پایه:</span>
          <strong style={{ color: 'var(--apple-text-primary)', fontSize: '15px' }}>
            {books?.length || 0} کتاب
          </strong>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: '22px',
          }}
        >
          {[1, 2].map((n) => (
            <div
              key={n}
              className="mac-card animate-pulse-subtle"
              style={{
                height: '210px',
                background: '#FFFFFF',
                borderRadius: '16px',
              }}
            />
          ))}
        </div>
      ) : books.length === 0 ? (
        /* Empty State */
        <div
          className="mac-card"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            color: 'var(--apple-text-secondary)',
          }}
        >
          <HelpCircle size={40} color="var(--apple-text-tertiary)" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '18px', color: 'var(--apple-text-primary)', marginBottom: '6px' }}>
            کتابی برای این پایه یافت نشد
          </h3>
          <p style={{ fontSize: '14px', marginBottom: '16px' }}>
            لطفاً پایه یا درس دیگری را انتخاب فرمایید.
          </p>
          <button onClick={onBackToGrades} className="mac-btn-primary">
            <span>بازگشت به لیست پایه‌ها</span>
          </button>
        </div>
      ) : (
        /* Books Grid */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: '24px',
          }}
        >
          {books.map((book) => (
            <div
              key={book.id}
              className="mac-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '24px 26px',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                borderRadius: '16px',
                border: '1px solid var(--apple-border)',
                background: '#FFFFFF',
                boxShadow: 'var(--apple-shadow-subtle)',
                transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onClick={() => onSelectBook(book)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = 'var(--apple-blue)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--apple-shadow-subtle)';
                e.currentTarget.style.borderColor = 'var(--apple-border)';
              }}
            >
              {/* Top Accent line */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  left: 0,
                  height: '4px',
                  background: 'linear-gradient(90deg, #0071E3, #34C759)',
                }}
              />

              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '14px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 'bold',
                      padding: '3px 10px',
                      borderRadius: '14px',
                      background: 'var(--apple-blue-soft)',
                      color: 'var(--apple-blue)',
                    }}
                  >
                    {subject?.name} • {grade?.name}
                  </span>

                  <span
                    style={{
                      fontSize: '12px',
                      color: 'var(--apple-text-tertiary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <FileText size={14} color="var(--apple-blue)" />
                    <span>{book.questions_count !== undefined ? `${book.questions_count} تست` : ''}</span>
                  </span>
                </div>

                <h2
                  style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: 'var(--apple-text-primary)',
                    marginBottom: '10px',
                    lineHeight: '1.5',
                  }}
                >
                  {book.title}
                </h2>

                <p
                  style={{
                    fontSize: '14px',
                    color: 'var(--apple-text-secondary)',
                    lineHeight: '1.65',
                    marginBottom: '20px',
                    minHeight: '44px',
                  }}
                >
                  {book.description || 'مجموعه آزمون‌های استاندارد با پاسخنامه تشریحی گام‌به‌گام.'}
                </p>
              </div>

              {/* Card Footer Button: «مشاهده تست‌ها» */}
              <div
                style={{
                  borderTop: '1px solid rgba(0, 0, 0, 0.06)',
                  paddingTop: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '12px',
                    color: 'var(--apple-text-tertiary)',
                  }}
                >
                  <Clock size={13} />
                  <span>حل تمرین و مطالعه آزاد</span>
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    color: 'var(--apple-blue)',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  <span>مشاهده تست‌ها</span>
                  <ArrowLeft size={16} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
