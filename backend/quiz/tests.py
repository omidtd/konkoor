from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from quiz.models import Subject, Grade, Book, Question


class QuizAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.grade_10, _ = Grade.objects.get_or_create(slug="10th", defaults={"name": "دهم", "order": 1})
        self.grade_11, _ = Grade.objects.get_or_create(slug="11th", defaults={"name": "یازدهم", "order": 2})

        self.subject = Subject.objects.create(name="ریاضیات", slug="math", order=1)
        self.other_subject = Subject.objects.create(name="فیزیک", slug="physics", order=2)

        self.book1 = Book.objects.create(
            subject=self.subject,
            grade=self.grade_11,
            title="حسابان ۱",
            description="کتاب حسابان پایه یازدهم",
            order=1
        )
        self.book2 = Book.objects.create(
            subject=self.subject,
            grade=self.grade_11,
            title="حسابان ۲",
            description="کتاب حسابان پایه یازدهم جلد دوم",
            order=2
        )
        self.other_book = Book.objects.create(
            subject=self.other_subject,
            grade=self.grade_10,
            title="فیزیک ۱",
            description="فیزیک پایه دهم",
            order=1
        )

        for i in range(1, 13):
            Question.objects.create(
                book=self.book1,
                question_number=i,
                question_text=f"متن سؤال تستی شماره {i}",
                option_1=f"گزینه ۱ برای سؤال {i}",
                option_2=f"گزینه ۲ برای سؤال {i}",
                option_3=f"گزینه ۳ برای سؤال {i}",
                option_4=f"گزینه ۴ برای سؤال {i}",
                correct_option=(i % 4) + 1,
                explanation=f"توضیحات تشریحی کامل برای سؤال {i}"
            )

    def test_get_subjects(self):
        url = reverse('subject-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(len(data), 2)
        self.assertEqual(data[0]['name'], "ریاضیات")
        self.assertEqual(data[0]['slug'], "math")
        self.assertEqual(data[0]['books_count'], 2)

    def test_get_subject_grades(self):
        url = reverse('subject-grades', kwargs={'subject_id': self.subject.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertGreaterEqual(len(data), 2)
        # grade_11 should have 2 books for math
        grade_11_data = next(g for g in data if g['slug'] == '11th')
        self.assertEqual(grade_11_data['books_count'], 2)
        # grade_10 should have 0 books for math
        grade_10_data = next(g for g in data if g['slug'] == '10th')
        self.assertEqual(grade_10_data['books_count'], 0)

    def test_get_subject_grade_books(self):
        url = reverse('subject-grade-books', kwargs={'subject_id': self.subject.id, 'grade_id': self.grade_11.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(len(data), 2)
        self.assertEqual(data[0]['title'], "حسابان ۱")
        self.assertEqual(data[0]['grade_name'], "یازدهم")
        self.assertEqual(data[0]['questions_count'], 12)

    def test_get_subject_books(self):
        url = reverse('subject-books', kwargs={'subject_id': self.subject.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(len(data), 2)
        self.assertEqual(data[0]['title'], "حسابان ۱")
        self.assertEqual(data[1]['title'], "حسابان ۲")
        self.assertEqual(data[0]['questions_count'], 12)

    def test_get_paginated_questions_page_1(self):
        url = f"{reverse('book-questions', kwargs={'book_id': self.book1.id})}?page=1&page_size=5"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(data['count'], 12)
        self.assertEqual(data['total_pages'], 3)
        self.assertEqual(data['current_page'], 1)
        self.assertIsNotNone(data['next'])
        self.assertIsNone(data['previous'])
        self.assertEqual(len(data['results']), 5)
        # Check ascending order of question_number
        self.assertEqual(data['results'][0]['question_number'], 1)
        self.assertEqual(data['results'][4]['question_number'], 5)

    def test_get_paginated_questions_page_2(self):
        url = f"{reverse('book-questions', kwargs={'book_id': self.book1.id})}?page=2&page_size=5"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(len(data['results']), 5)
        self.assertEqual(data['results'][0]['question_number'], 6)
        self.assertEqual(data['results'][4]['question_number'], 10)
        self.assertIsNotNone(data['previous'])
        self.assertIsNotNone(data['next'])

    def test_get_paginated_questions_page_3(self):
        url = f"{reverse('book-questions', kwargs={'book_id': self.book1.id})}?page=3&page_size=5"
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        data = response.json()
        self.assertEqual(len(data['results']), 2)
        self.assertEqual(data['results'][0]['question_number'], 11)
        self.assertEqual(data['results'][1]['question_number'], 12)
        self.assertIsNone(data['next'])
