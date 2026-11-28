import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import GradeSelection from './components/GradeSelection';
import BookSelection from './components/BookSelection';
import TestView from './components/TestView';
import { fetchSubjects, fetchBooksForSubjectAndGrade } from './api/quizApi';
import { AlertCircle, RefreshCw, BookOpen } from 'lucide-react';

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);

  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [error, setError] = useState(null);

  // Load subjects on initial mount
  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = () => {
    setLoadingSubjects(true);
    setError(null);
    fetchSubjects()
      .then((data) => {
        setSubjects(data);
        if (data && data.length > 0) {
          // Default to the first subject
          setSelectedSubject(data[0]);
          setSelectedGrade(null);
          setSelectedBook(null);
        }
        setLoadingSubjects(false);
      })
      .catch((err) => {
        console.error('Failed to load subjects:', err);
        setError('خطا در ارتباط با سرور جنگو و پایگاه داده PostgreSQL. لطفاً اطمینان حاصل فرمایید سرویس‌های بک‌اند فعال باشند.');
        setLoadingSubjects(false);
      });
  };

  // Level 1: Subject Selection (from Navbar) -> opens Level 2 Grade Selection
  const handleSelectSubject = (subject) => {
    setSelectedSubject(subject);
    setSelectedGrade(null);
    setSelectedBook(null);
    setBooks([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Level 2: Grade Selection -> opens Level 3 Book Selection
  const handleSelectGrade = (grade) => {
    setSelectedGrade(grade);
    setSelectedBook(null);
    setLoadingBooks(true);

    fetchBooksForSubjectAndGrade(selectedSubject.id, grade.id)
      .then((data) => {
        setBooks(data);
        setLoadingBooks(false);
      })
      .catch((err) => {
        console.error('Failed to load books for grade:', err);
        setLoadingBooks(false);
      });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Level 3: Book Selection -> opens Level 4 Book Tests Sheet
  const handleSelectBook = (book) => {
    setSelectedBook(book);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Back from Level 4 (TestView) to Level 3 (BookSelection)
  const handleBackToBooks = () => {
    setSelectedBook(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Back from Level 3 (BookSelection) to Level 2 (GradeSelection)
  const handleBackToGrades = () => {
    setSelectedGrade(null);
    setSelectedBook(null);
    setBooks([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Home navigation
  const handleGoHome = () => {
    setSelectedBook(null);
    setSelectedGrade(null);
    if (subjects.length > 0) {
      setSelectedSubject(subjects[0]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navigation Bar */}
      <Navbar
        subjects={subjects}
        selectedSubject={selectedSubject}
        onSelectSubject={handleSelectSubject}
        onGoHome={handleGoHome}
        loadingSubjects={loadingSubjects}
      />

      {/* Main Container */}
      <main style={{ flex: 1, maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '0 20px' }}>
        {error ? (
          <div
            className="mac-card"
            style={{
              marginTop: '40px',
              padding: '36px',
              textAlign: 'center',
              background: '#FFF5F5',
              border: '1px solid var(--apple-red-border)',
              color: 'var(--apple-red-text)',
            }}
          >
            <AlertCircle size={44} style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
              خطا در برقراری ارتباط با سامانه
            </h3>
            <p style={{ fontSize: '14px', marginBottom: '20px', maxWidth: '520px', margin: '0 auto 20px' }}>
              {error}
            </p>
            <button onClick={loadSubjects} className="mac-btn-primary">
              <RefreshCw size={15} />
              <span>تلاش مجدد</span>
            </button>
          </div>
        ) : selectedBook ? (
          /* Level 4: Book Tests Sheet (تست‌های کتاب) */
          <TestView
            book={selectedBook}
            subject={selectedSubject}
            grade={selectedGrade}
            onBackToBooks={handleBackToBooks}
          />
        ) : selectedGrade ? (
          /* Level 3: Book Selection View (کتاب‌های هر پایه) */
          <BookSelection
            subject={selectedSubject}
            grade={selectedGrade}
            books={books}
            loading={loadingBooks}
            onSelectBook={handleSelectBook}
            onBackToGrades={handleBackToGrades}
          />
        ) : (
          /* Level 2: Grade Selection View (انتخاب پایه تحصیلی) */
          <GradeSelection
            subject={selectedSubject}
            onSelectGrade={handleSelectGrade}
          />
        )}
      </main>

      {/* Minimalist Authentic Footer (Hidden in Print) */}
      <footer
        className="no-print"
        style={{
          borderTop: '1px solid var(--apple-border)',
          background: 'rgba(255, 255, 255, 0.75)',
          backdropFilter: 'blur(10px)',
          padding: '20px',
          textAlign: 'center',
          fontSize: '13px',
          color: 'var(--apple-text-tertiary)',
          marginTop: 'auto',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontWeight: 'bold', color: 'var(--apple-text-primary)' }}>
              سامانه تست‌های آموزشی و کنکور سراسری
            </span>
            <span>•</span>
            <span>طراحی منطبق بر کتاب‌های کمک‌آموزشی استاندارد ایران</span>
          </div>
          <div>
            <span>پایگاه داده PostgreSQL • فرمول‌های KaTeX و mhchem • رابط کاربری ری‌اکت</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
