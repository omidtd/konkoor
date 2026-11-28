import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Loader2,
  Printer,
  Award,
} from 'lucide-react';
import QuestionCard from './QuestionCard';
import { fetchQuestions } from '../api/quizApi';

export default function TestView({
  book,
  subject,
  grade,
  onBackToBooks,
}) {
  const [questions, setQuestions] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [userAnswers, setUserAnswers] = useState({});
  const [error, setError] = useState(null);

  const sentinelRef = useRef(null);

  // Initial load: Fetch Page 1 with page_size=10
  useEffect(() => {
    let isMounted = true;
    setLoadingInitial(true);
    setQuestions([]);
    setPage(1);
    setHasMore(true);
    setUserAnswers({});
    setError(null);

    fetchQuestions(book.id, 1, 10)
      .then((data) => {
        if (!isMounted) return;
        setQuestions(data.results || []);
        setTotalCount(data.count || 0);
        setTotalPages(data.total_pages || 1);
        setHasMore(Boolean(data.next));
        setLoadingInitial(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message);
        setLoadingInitial(false);
      });

    return () => {
      isMounted = false;
    };
  }, [book.id]);

  // Load next batch (page_size=10)
  const loadMoreQuestions = useCallback(() => {
    if (loadingMore || !hasMore || loadingInitial) return;

    setLoadingMore(true);
    const nextPage = page + 1;

    fetchQuestions(book.id, nextPage, 10)
      .then((data) => {
        setQuestions((prev) => {
          const existingIds = new Set(prev.map((q) => q.id));
          const newItems = (data.results || []).filter((q) => !existingIds.has(q.id));
          return [...prev, ...newItems];
        });
        setPage(nextPage);
        setHasMore(Boolean(data.next));
        setLoadingMore(false);
      })
      .catch((err) => {
        console.error('Error loading next batch of questions:', err);
        setLoadingMore(false);
      });
  }, [book.id, page, hasMore, loadingMore, loadingInitial]);

  // Infinite Scroll via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && hasMore && !loadingMore && !loadingInitial) {
          loadMoreQuestions();
        }
      },
      {
        root: null,
        rootMargin: '250px',
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);

    return () => {
      if (sentinel) {
        observer.unobserve(sentinel);
      }
    };
  }, [hasMore, loadingMore, loadingInitial, loadMoreQuestions]);

  const handleAnswer = (questionId, optionNumber) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionNumber,
    }));
  };

  const handleResetTest = () => {
    if (window.confirm('آیا مایل به بازنشانی پاسخ‌ها و مطالعه مجدد این کتاب هستید؟')) {
      setUserAnswers({});
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Score statistics
  const answeredCount = Object.keys(userAnswers).length;
  const correctCount = questions.reduce((acc, q) => {
    return userAnswers[q.id] === q.correct_option ? acc + 1 : acc;
  }, 0);
  const scorePercent = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <div className="animate-fade-in-up test-view-container" style={{ padding: '24px 0 80px' }}>
      {/* Top Header & Breadcrumb Bar (Hidden during printing) */}
      <div
        className="no-print test-top-bar"
        style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid var(--apple-border)',
          padding: '16px 22px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
          boxShadow: 'var(--apple-shadow-subtle)',
        }}
      >
        {/* Back and Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button
            onClick={onBackToBooks}
            className="mac-btn-secondary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13.5px',
            }}
          >
            <ArrowRight size={16} />
            <span>بازگشت به لیست کتاب‌ها</span>
          </button>

          {/* Clean Breadcrumb: شیمی › دهم › کتاب اول */}
          <nav
            aria-label="مسیر راهنما"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13.5px',
              color: 'var(--apple-text-secondary)',
            }}
          >
            <span style={{ fontWeight: 'bold', color: 'var(--apple-text-primary)' }}>
              {subject?.name}
            </span>
            <span>›</span>
            <span style={{ fontWeight: 'bold', color: 'var(--apple-text-primary)' }}>
              {grade?.name}
            </span>
            <span>›</span>
            <span
              style={{
                background: 'var(--apple-blue-soft)',
                color: 'var(--apple-blue)',
                padding: '2px 10px',
                borderRadius: '8px',
                fontWeight: 'bold',
              }}
            >
              {book.title}
            </span>
          </nav>
        </div>

        {/* Action Controls: Print & Reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handlePrint}
            className="mac-btn-secondary"
            title="چاپ برگه تست‌ها در قالب کتاب واقعی"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
            }}
          >
            <Printer size={15} />
            <span>چاپ برگه آزمون</span>
          </button>

          {answeredCount > 0 && (
            <button
              onClick={handleResetTest}
              className="mac-btn-secondary"
              title="پاک کردن پاسخ‌ها"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                color: 'var(--apple-red-text)',
              }}
            >
              <RotateCcw size={14} />
              <span>پاسخگویی مجدد</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress & Live Performance Strip (Hidden in Print) */}
      {answeredCount > 0 && (
        <div
          className="no-print"
          style={{
            background: 'linear-gradient(90deg, #F0F6FF 0%, #FFFFFF 100%)',
            border: '1px solid #D0E2FF',
            borderRadius: '12px',
            padding: '12px 20px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '13.5px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} color="var(--apple-blue)" />
            <span style={{ fontWeight: 'bold', color: 'var(--apple-text-primary)' }}>
              وضعیت پاسخگویی شما:
            </span>
            <span>
              پاسخ داده شده: <strong>{answeredCount}</strong> از <strong>{totalCount}</strong> تست
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ color: '#15803D', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <CheckCircle2 size={15} />
              <span>{correctCount} درست</span>
            </span>
            <span style={{ color: '#DC2626', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <XCircle size={15} />
              <span>{answeredCount - correctCount} نادرست</span>
            </span>
            <span
              style={{
                fontWeight: 'bold',
                padding: '2px 8px',
                borderRadius: '6px',
                background: scorePercent >= 60 ? '#EAF9EE' : '#FEECEB',
                color: scorePercent >= 60 ? '#15803D' : '#DC2626',
              }}
            >
              درصد پاسخگویی: {scorePercent}٪
            </span>
          </div>
        </div>
      )}

      {/* 
        ========================================================================
        AUTHENTIC PRINTABLE PREP-BOOK PAGE (صفحه کتاب کمک‌آموزشی واقعی)
        Single Continuous Crisp White Paper Page (max-width: 1200px)
        ========================================================================
      */}
      <div
        className="book-sheet-container"
        style={{
          background: '#FFFFFF',
          maxWidth: '1200px',
          margin: '0 auto',
          borderRadius: '8px',
          boxShadow: '0 4px 28px rgba(0, 0, 0, 0.05), 0 1px 4px rgba(0, 0, 0, 0.02)',
          border: '1px solid #E5E7EB',
          overflow: 'hidden',
        }}
      >
        {/* Authentic Running Book Header (سربرگ کتاب کمک‌آموزشی) */}
        <header
          className="book-running-header"
          style={{
            background: '#FAFAFC',
            borderBottom: '2px solid #0071E3',
            padding: '16px 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          {/* Right side: Publisher / Category branding */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#0071E3',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '15px',
              }}
            >
              <BookMarked size={18} />
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#1A1A1A' }}>
                تست‌های {book.title}
              </div>
              <div style={{ fontSize: '12px', color: '#666666' }}>
                بانک سؤالات چهارگزینه‌ای طبقه‌بندی شده با پاسخنامه تشریحی
              </div>
            </div>
          </div>

          {/* Center: Running header text (درس • پایه • نام کتاب) */}
          <div
            className="book-header-center"
            style={{
              fontSize: '14px',
              fontWeight: 'bold',
              color: '#0071E3',
              background: '#FFFFFF',
              padding: '6px 18px',
              borderRadius: '20px',
              border: '1px solid #D0E2FF',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
            }}
          >
            <span>{subject?.name}</span>
            <span style={{ margin: '0 8px', color: '#888' }}>•</span>
            <span>پایه {grade?.name}</span>
            <span style={{ margin: '0 8px', color: '#888' }}>•</span>
            <span>{book.title}</span>
          </div>

          {/* Left side: Questions count badge */}
          <div style={{ fontSize: '13px', color: '#555555', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>تعداد کل تست‌ها:</span>
            <strong style={{ color: '#0071E3', fontSize: '14.5px' }}>
              {totalCount || questions.length} سؤال
            </strong>
          </div>
        </header>

        {/* Continuous Question Stream */}
        <div className="book-questions-body" style={{ padding: '0 32px' }}>
          {loadingInitial ? (
            /* Loading State */
            <div style={{ padding: '60px 0', textAlign: 'center' }}>
              <Loader2
                size={36}
                color="#0071E3"
                className="animate-spin"
                style={{ margin: '0 auto 16px' }}
              />
              <p style={{ color: '#666', fontSize: '15px' }}>
                در حال بارگذاری تست‌های کتاب...
              </p>
            </div>
          ) : error ? (
            /* Error State */
            <div
              style={{
                margin: '32px 0',
                padding: '28px',
                background: '#FFF5F5',
                borderRadius: '8px',
                border: '1px solid #FFCCD0',
                textAlign: 'center',
                color: '#D70015',
              }}
            >
              <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>خطا در دریافت سؤالات</p>
              <p style={{ fontSize: '14px' }}>{error}</p>
            </div>
          ) : questions.length === 0 ? (
            /* Empty State */
            <div style={{ padding: '60px 0', textAlign: 'center', color: '#777' }}>
              <p>سؤالی برای این کتاب ثبت نشده است.</p>
            </div>
          ) : (
            /* Questions List */
            <>
              {questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  userAnswer={userAnswers[q.id]}
                  onAnswer={handleAnswer}
                />
              ))}

              {/* Infinite Scroll Sentinel element */}
              <div
                ref={sentinelRef}
                style={{
                  height: '24px',
                  margin: '10px 0',
                }}
              />

              {/* Loading More Indicator */}
              {loadingMore && (
                <div
                  className="no-print"
                  style={{
                    padding: '24px',
                    textAlign: 'center',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    color: '#0071E3',
                    fontSize: '14px',
                  }}
                >
                  <Loader2 size={20} className="animate-spin" />
                  <span>در حال بارگذاری ۱۰ تست بعدی...</span>
                </div>
              )}

              {/* End of Sheet Indicator */}
              {!hasMore && questions.length > 0 && (
                <footer
                  className="book-sheet-footer"
                  style={{
                    padding: '24px 0 32px',
                    textAlign: 'center',
                    borderTop: '2px dashed #ECEEF2',
                    marginTop: '20px',
                    color: '#777777',
                    fontSize: '13.5px',
                  }}
                >
                  <p style={{ fontWeight: 'bold', color: '#333333', marginBottom: '4px' }}>
                    پایان سؤالات {book.title}
                  </p>
                  <p>
                    مجموع {questions.length} سؤال تستی مطالعه شد. با کلیک بر روی گزینه‌ها، پاسخنامه تشریحی در سمت چپ هر سؤال قابل مشاهده است.
                  </p>
                </footer>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
