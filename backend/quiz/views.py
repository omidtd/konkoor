from rest_framework import generics
from django.shortcuts import get_object_or_404
from .models import Subject, Grade, Book, Question
from .serializers import SubjectSerializer, GradeSerializer, BookSerializer, QuestionSerializer
from .pagination import StandardResultsSetPagination


class SubjectListView(generics.ListAPIView):
    """
    GET /api/subjects/ - returns all subjects
    """
    queryset = Subject.objects.all().order_by('order', 'id')
    serializer_class = SubjectSerializer
    pagination_class = None


class SubjectDetailView(generics.RetrieveAPIView):
    """
    GET /api/subjects/<id>/ - returns subject details
    """
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer


class SubjectGradesView(generics.ListAPIView):
    """
    GET /api/subjects/<subject_id>/grades/ - returns 4 grades for this subject
    with books_count specifically computed for this subject.
    """
    serializer_class = GradeSerializer
    pagination_class = None

    def get_queryset(self):
        subject_id = self.kwargs['subject_id']
        get_object_or_404(Subject, id=subject_id)
        return Grade.objects.all().order_by('order', 'id')

    def get_serializer_context(self):
        context = super().get_serializer_context()
        subject_id = self.kwargs.get('subject_id')
        if subject_id:
            context['subject'] = get_object_or_404(Subject, id=subject_id)
        return context


class SubjectGradeBooksView(generics.ListAPIView):
    """
    GET /api/subjects/<subject_id>/grades/<grade_id>/books/ - returns books for the (subject, grade) pair
    """
    serializer_class = BookSerializer
    pagination_class = None

    def get_queryset(self):
        subject_id = self.kwargs['subject_id']
        grade_id = self.kwargs['grade_id']
        get_object_or_404(Subject, id=subject_id)
        get_object_or_404(Grade, id=grade_id)
        return Book.objects.filter(subject_id=subject_id, grade_id=grade_id).order_by('order', 'id')


class SubjectBooksView(generics.ListAPIView):
    """
    GET /api/subjects/<subject_id>/books/ - dynamically fetches all books belonging to selected subject
    """
    serializer_class = BookSerializer
    pagination_class = None

    def get_queryset(self):
        subject_id = self.kwargs['subject_id']
        get_object_or_404(Subject, id=subject_id)
        return Book.objects.filter(subject_id=subject_id).order_by('order', 'id')


class BookDetailView(generics.RetrieveAPIView):
    """
    GET /api/books/<id>/ - returns book details
    """
    queryset = Book.objects.all()
    serializer_class = BookSerializer


class BookQuestionsView(generics.ListAPIView):
    """
    GET /api/books/<book_id>/questions/?page=1&page_size=10
    returns paginated questions for the selected book ordered by question_number ascending
    """
    serializer_class = QuestionSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        book_id = self.kwargs['book_id']
        get_object_or_404(Book, id=book_id)
        return Question.objects.filter(book_id=book_id).order_by('question_number', 'id')
