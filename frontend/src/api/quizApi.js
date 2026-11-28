const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

/**
 * Fetch all subjects from Django backend
 * GET /api/subjects/
 */
export async function fetchSubjects() {
  const res = await fetch(`${API_BASE_URL}/subjects/`);
  if (!res.ok) {
    throw new Error(`خطا در بارگذاری دروس: ${res.statusText}`);
  }
  return res.json();
}

/**
 * Fetch 4 grades for a selected subject
 * GET /api/subjects/<subject_id>/grades/
 */
export async function fetchGradesForSubject(subjectId) {
  const res = await fetch(`${API_BASE_URL}/subjects/${subjectId}/grades/`);
  if (!res.ok) {
    throw new Error(`خطا در بارگذاری پایه‌های درس: ${res.statusText}`);
  }
  return res.json();
}

/**
 * Fetch books belonging to a specific (subject, grade) pair
 * GET /api/subjects/<subject_id>/grades/<grade_id>/books/
 */
export async function fetchBooksForSubjectAndGrade(subjectId, gradeId) {
  const res = await fetch(`${API_BASE_URL}/subjects/${subjectId}/grades/${gradeId}/books/`);
  if (!res.ok) {
    throw new Error(`خطا در بارگذاری کتاب‌های پایه: ${res.statusText}`);
  }
  return res.json();
}

/**
 * Fetch single book detail
 * GET /api/books/<book_id>/
 */
export async function fetchBookDetail(bookId) {
  const res = await fetch(`${API_BASE_URL}/books/${bookId}/`);
  if (!res.ok) {
    throw new Error(`خطا در بارگذاری مشخصات کتاب: ${res.statusText}`);
  }
  return res.json();
}

/**
 * Fetch paginated questions for a book (infinite scroll ordered by question_number ascending)
 * GET /api/books/<book_id>/questions/?page=<page>&page_size=<pageSize>
 */
export async function fetchQuestions(bookId, page = 1, pageSize = 10) {
  const res = await fetch(`${API_BASE_URL}/books/${bookId}/questions/?page=${page}&page_size=${pageSize}`);
  if (!res.ok) {
    throw new Error(`خطا در بارگذاری سؤالات: ${res.statusText}`);
  }
  return res.json();
}
