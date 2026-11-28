from rest_framework import serializers
from .models import Subject, Grade, Book, Question


class SubjectSerializer(serializers.ModelSerializer):
    books_count = serializers.IntegerField(source='books.count', read_only=True)

    class Meta:
        model = Subject
        fields = ['id', 'name', 'slug', 'order', 'books_count']


class GradeSerializer(serializers.ModelSerializer):
    books_count = serializers.SerializerMethodField()
    subject_id = serializers.SerializerMethodField()
    subject_name = serializers.SerializerMethodField()

    class Meta:
        model = Grade
        fields = ['id', 'name', 'slug', 'order', 'books_count', 'subject_id', 'subject_name']

    def get_books_count(self, obj):
        subject = self.context.get('subject')
        if subject:
            return obj.books.filter(subject=subject).count()
        return obj.books.count()

    def get_subject_id(self, obj):
        subject = self.context.get('subject')
        return subject.id if subject else None

    def get_subject_name(self, obj):
        subject = self.context.get('subject')
        return subject.name if subject else None


class BookSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    grade_name = serializers.CharField(source='grade.name', read_only=True)
    questions_count = serializers.IntegerField(source='questions.count', read_only=True)

    class Meta:
        model = Book
        fields = [
            'id',
            'subject',
            'subject_name',
            'grade',
            'grade_name',
            'title',
            'description',
            'order',
            'questions_count',
        ]


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = [
            'id',
            'book',
            'question_number',
            'question_text',
            'option_1',
            'option_2',
            'option_3',
            'option_4',
            'correct_option',
            'explanation',
        ]
