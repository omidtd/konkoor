from django.urls import path
from .views import (
    SubjectListView,
    SubjectDetailView,
    SubjectGradesView,
    SubjectGradeBooksView,
    SubjectBooksView,
    BookDetailView,
    BookQuestionsView,
)

urlpatterns = [
    path('subjects/', SubjectListView.as_view(), name='subject-list'),
    path('subjects/<int:pk>/', SubjectDetailView.as_view(), name='subject-detail'),
    path('subjects/<int:subject_id>/grades/', SubjectGradesView.as_view(), name='subject-grades'),
    path('subjects/<int:subject_id>/grades/<int:grade_id>/books/', SubjectGradeBooksView.as_view(), name='subject-grade-books'),
    path('subjects/<int:subject_id>/books/', SubjectBooksView.as_view(), name='subject-books'),
    path('books/<int:pk>/', BookDetailView.as_view(), name='book-detail'),
    path('books/<int:book_id>/questions/', BookQuestionsView.as_view(), name='book-questions'),
]
