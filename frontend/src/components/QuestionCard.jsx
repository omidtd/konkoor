import React, { useMemo } from 'react';
import { CheckCircle2, XCircle, Lightbulb, Check, HelpCircle } from 'lucide-react';
import MathRenderer from './MathRenderer';

export default function QuestionCard({
  question,
  userAnswer,
  onAnswer,
}) {
  const selectedOption = userAnswer !== undefined && userAnswer !== null ? userAnswer : null;
  const isAnswered = selectedOption !== null;

  const options = useMemo(() => [
    { number: 1, label: '۱)', text: question.option_1 },
    { number: 2, label: '۲)', text: question.option_2 },
    { number: 3, label: '۳)', text: question.option_3 },
    { number: 4, label: '۴)', text: question.option_4 },
  ], [question.option_1, question.option_2, question.option_3, question.option_4]);

  // Determine dynamic option layout: 1x4 (row), 2x2 (grid), or 4x1 (stack)
  const layoutMode = useMemo(() => {
    const lengths = options.map((opt) => (opt.text ? opt.text.trim().length : 0));
    const maxLen = Math.max(...lengths);
    const hasNewlines = options.some((opt) => opt.text && opt.text.includes('\n'));

    if (hasNewlines || maxLen > 52) {
      return 'stack'; // 4x1
    }
    if (maxLen > 18) {
      return 'grid'; // 2x2
    }
    return 'row'; // 1x4
  }, [options]);

  const handleOptionClick = (optionNumber) => {
    if (!isAnswered) {
      onAnswer(question.id, optionNumber);
    }
  };

  const isCorrect = (optNum) => question.correct_option === optNum;
  const isSelected = (optNum) => selectedOption === optNum;

  // Option button styling
  const getOptionStyle = (optNum) => {
    const base = {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'flex-start',
      padding: '10px 14px',
      borderRadius: '8px',
      fontFamily: 'inherit',
      fontSize: '15px',
      cursor: isAnswered ? 'default' : 'pointer',
      textAlign: 'right',
      transition: 'all 0.18s ease',
      gap: '8px',
      border: '1px solid #E2E4E9',
      background: '#FAFAFA',
      position: 'relative',
      userSelect: 'none',
      width: '100%',
    };

    if (!isAnswered) {
      return {
        ...base,
        color: '#1D1D1F',
      };
    }

    if (isCorrect(optNum)) {
      // Emerald green for correct answer
      return {
        ...base,
        background: '#EAF9EE',
        border: '1.5px solid #28CD41',
        color: '#15803D',
        fontWeight: 'bold',
        boxShadow: '0 1px 4px rgba(40, 205, 65, 0.18)',
      };
    }

    if (isSelected(optNum) && !isCorrect(optNum)) {
      // Soft coral red for chosen wrong answer
      return {
        ...base,
        background: '#FEECEB',
        border: '1.5px solid #FF3B30',
        color: '#DC2626',
        fontWeight: 'bold',
        boxShadow: '0 1px 4px rgba(255, 59, 48, 0.18)',
      };
    }

    return {
      ...base,
      background: '#F9FAFB',
      border: '1px solid #EAEAEA',
      color: '#8A8F98',
      opacity: 0.75,
    };
  };

  return (
    <article
      id={`question-${question.question_number}`}
      className="book-question-row"
      style={{
        padding: '24px 0',
        borderBottom: '1px solid #ECEEF2',
        position: 'relative',
      }}
    >
      {/* 
        Interactive 2-column Side-by-Side container:
        In RTL layout:
        First column (Right) = Question Prompt + 4 Options
        Second column (Left) = Detailed Explanation Panel (پاسخنامه تشریحی)
      */}
      <div
        className={`book-question-split ${isAnswered ? 'is-answered' : ''}`}
        style={{
          display: 'grid',
          gridTemplateColumns: isAnswered ? 'minmax(0, 1.15fr) minmax(0, 0.95fr)' : '1fr',
          gap: isAnswered ? '28px' : '0px',
          alignItems: 'start',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Right Column: Question Item (سؤال و گزینه‌ها) */}
        <div style={{ minWidth: 0 }}>
          {/* Question Number Badge & Meta */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#0071E3',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 'bold',
                padding: '3px 12px',
                borderRadius: '6px',
                lineHeight: '1.5',
              }}
            >
              <span>تست {question.question_number}</span>
            </div>

            {isAnswered && (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 'bold',
                  padding: '2px 10px',
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: isCorrect(selectedOption) ? '#EAF9EE' : '#FEECEB',
                  color: isCorrect(selectedOption) ? '#15803D' : '#DC2626',
                }}
              >
                {isCorrect(selectedOption) ? (
                  <>
                    <CheckCircle2 size={13} />
                    <span>پاسخ شما صحیح است</span>
                  </>
                ) : (
                  <>
                    <XCircle size={13} />
                    <span>پاسخ شما نادرست بود</span>
                  </>
                )}
              </span>
            )}
          </div>

          {/* Question Text with KaTeX + mhchem rendering */}
          <div
            className="book-question-text"
            style={{
              fontSize: '16.5px',
              lineHeight: '1.9',
              color: '#1A1A1A',
              marginBottom: '18px',
              fontWeight: '500',
            }}
          >
            <MathRenderer text={question.question_text} />
          </div>

          {/* 4 Adaptive Options */}
          <div
            className={`options-container layout-${layoutMode} ${isAnswered ? 'side-by-side' : ''}`}
            style={{
              display: 'grid',
              gridTemplateColumns:
                layoutMode === 'row'
                  ? isAnswered ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)'
                  : layoutMode === 'grid'
                  ? 'repeat(2, 1fr)'
                  : '1fr',
              gap: '10px',
            }}
          >
            {options.map((opt) => (
              <button
                key={opt.number}
                type="button"
                onClick={() => handleOptionClick(opt.number)}
                style={getOptionStyle(opt.number)}
                disabled={isAnswered}
                className="book-option-btn"
                onMouseEnter={(e) => {
                  if (!isAnswered) {
                    e.currentTarget.style.borderColor = '#0071E3';
                    e.currentTarget.style.background = '#F0F6FF';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isAnswered) {
                    e.currentTarget.style.borderColor = '#E2E4E9';
                    e.currentTarget.style.background = '#FAFAFA';
                  }
                }}
              >
                {/* Option Number: ۱) ۲) ۳) ۴) */}
                <span
                  style={{
                    fontWeight: 'bold',
                    fontSize: '15px',
                    color: isAnswered && isCorrect(opt.number)
                      ? '#15803D'
                      : isAnswered && isSelected(opt.number)
                      ? '#DC2626'
                      : '#0071E3',
                    flexShrink: 0,
                  }}
                >
                  {opt.label}
                </span>

                {/* Option Text with LaTeX support */}
                <span style={{ flex: 1, textAlign: 'right' }}>
                  <MathRenderer text={opt.text} />
                </span>

                {/* Small indicator if answered */}
                {isAnswered && isCorrect(opt.number) && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: '#15803D',
                      flexShrink: 0,
                    }}
                  >
                    (صحیح)
                  </span>
                )}
                {isAnswered && isSelected(opt.number) && !isCorrect(opt.number) && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 'bold',
                      color: '#DC2626',
                      flexShrink: 0,
                    }}
                  >
                    (انتخاب شما)
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 
          Left Column: Step-by-Step Explanation Panel (پاسخنامه تشریحی سمت چپ سوال)
          Revealed smoothly upon option click!
        */}
        {isAnswered && (
          <aside
            className="book-explanation-panel animate-fade-in-up"
            style={{
              minWidth: 0,
              background: '#F8FAFC',
              borderRadius: '10px',
              border: '1px solid #D9E2EC',
              borderRight: '4px solid #0071E3',
              padding: '16px 20px',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
            }}
          >
            {/* Header of Explanation */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '10px',
                marginBottom: '12px',
                borderBottom: '1px solid #E2E8F0',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: '#0071E3',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Lightbulb size={15} />
                </div>
                <h4
                  style={{
                    fontSize: '14.5px',
                    fontWeight: 'bold',
                    color: '#0F172A',
                    margin: 0,
                  }}
                >
                  پاسخنامه تشریحی تست {question.question_number}
                </h4>
              </div>

              <div
                style={{
                  fontSize: '12.5px',
                  fontWeight: 'bold',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  background: '#EAF9EE',
                  color: '#15803D',
                  border: '1px solid #28CD41',
                }}
              >
                گزینه صحیح: گزینه {question.correct_option}
              </div>
            </div>

            {/* Explanation Body with KaTeX formulas */}
            <div
              className="book-explanation-body"
              style={{
                fontSize: '14.5px',
                lineHeight: '1.9',
                color: '#334155',
                textAlign: 'justify',
              }}
            >
              <MathRenderer text={question.explanation} />
            </div>
          </aside>
        )}
      </div>
    </article>
  );
}
