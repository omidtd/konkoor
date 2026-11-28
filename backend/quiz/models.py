from django.db import models


class Subject(models.Model):
    name = models.CharField(max_length=100, verbose_name="نام رشته / درس")
    slug = models.SlugField(max_length=120, unique=True, allow_unicode=True, verbose_name="اسلاگ")
    order = models.PositiveIntegerField(default=0, verbose_name="ترتیب نمایش")

    class Meta:
        ordering = ['order', 'id']
        verbose_name = "موضوع"
        verbose_name_plural = "موضوعات"

    def __str__(self):
        return self.name


class Grade(models.Model):
    name = models.CharField(max_length=50, verbose_name="نام پایه")
    slug = models.SlugField(max_length=60, unique=True, allow_unicode=True, verbose_name="اسلاگ")
    order = models.PositiveIntegerField(default=0, verbose_name="ترتیب نمایش")

    class Meta:
        ordering = ['order', 'id']
        verbose_name = "پایه"
        verbose_name_plural = "پایه‌ها"

    def __str__(self):
        return self.name


class Book(models.Model):
    subject = models.ForeignKey(
        Subject,
        related_name='books',
        on_delete=models.CASCADE,
        verbose_name="درس / موضوع"
    )
    grade = models.ForeignKey(
        Grade,
        related_name='books',
        on_delete=models.CASCADE,
        verbose_name="پایه"
    )
    title = models.CharField(max_length=200, verbose_name="عنوان کتاب")
    description = models.TextField(blank=True, verbose_name="توضیحات")
    order = models.PositiveIntegerField(default=0, verbose_name="ترتیب نمایش")

    class Meta:
        ordering = ['order', 'id']
        verbose_name = "کتاب"
        verbose_name_plural = "کتاب‌ها"

    def __str__(self):
        return f"{self.subject.name} - {self.grade.name} - {self.title}"


class Question(models.Model):
    book = models.ForeignKey(
        Book,
        related_name='questions',
        on_delete=models.CASCADE,
        verbose_name="کتاب"
    )
    question_number = models.PositiveIntegerField(verbose_name="شماره سؤال")
    question_text = models.TextField(verbose_name="متن سؤال")
    option_1 = models.TextField(verbose_name="گزینه ۱")
    option_2 = models.TextField(verbose_name="گزینه ۲")
    option_3 = models.TextField(verbose_name="گزینه ۳")
    option_4 = models.TextField(verbose_name="گزینه ۴")
    correct_option = models.PositiveSmallIntegerField(
        choices=[(1, 'گزینه ۱'), (2, 'گزینه ۲'), (3, 'گزینه ۳'), (4, 'گزینه ۴')],
        verbose_name="گزینه صحیح"
    )
    explanation = models.TextField(verbose_name="پاسخنامه تشریحی")

    class Meta:
        ordering = ['question_number', 'id']
        unique_together = ('book', 'question_number')
        verbose_name = "سؤال"
        verbose_name_plural = "سؤالات"

    def __str__(self):
        return f"سؤال {self.question_number} - {self.book.title}"
