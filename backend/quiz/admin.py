from django.contrib import admin
from .models import Subject, Grade, Book, Question


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'slug', 'order')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Grade)
class GradeAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'slug', 'order')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'subject', 'grade', 'order')
    list_filter = ('subject', 'grade')
    search_fields = ('title', 'description')


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'book', 'question_number', 'correct_option')
    list_filter = ('book__subject', 'book__grade', 'book')
    search_fields = ('question_text', 'explanation')
