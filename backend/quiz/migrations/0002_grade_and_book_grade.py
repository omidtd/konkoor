# Generated manually for 4-level hierarchy (Subject -> Grade -> Book -> Question)

import django.db.models.deletion
from django.db import migrations, models


def create_initial_grades(apps, schema_editor):
    Grade = apps.get_model('quiz', 'Grade')
    grades_data = [
        {'name': 'دهم', 'slug': '10th', 'order': 1},
        {'name': 'یازدهم', 'slug': '11th', 'order': 2},
        {'name': 'دوازدهم', 'slug': '12th', 'order': 3},
        {'name': 'جامع', 'slug': 'comprehensive', 'order': 4},
    ]
    for g in grades_data:
        Grade.objects.get_or_create(slug=g['slug'], defaults=g)


class Migration(migrations.Migration):

    dependencies = [
        ('quiz', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Grade',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=50, verbose_name='نام پایه')),
                ('slug', models.SlugField(allow_unicode=True, max_length=60, unique=True, verbose_name='اسلاگ')),
                ('order', models.PositiveIntegerField(default=0, verbose_name='ترتیب نمایش')),
            ],
            options={
                'verbose_name': 'پایه',
                'verbose_name_plural': 'پایه‌ها',
                'ordering': ['order', 'id'],
            },
        ),
        migrations.RunPython(create_initial_grades, reverse_code=migrations.RunPython.noop),
        migrations.AddField(
            model_name='book',
            name='grade',
            field=models.ForeignKey(
                default=1,
                on_delete=django.db.models.deletion.CASCADE,
                related_name='books',
                to='quiz.grade',
                verbose_name='پایه'
            ),
            preserve_default=False,
        ),
        migrations.AlterField(
            model_name='book',
            name='subject',
            field=models.ForeignKey(
                on_delete=django.db.models.deletion.CASCADE,
                related_name='books',
                to='quiz.subject',
                verbose_name='درس / موضوع'
            ),
        ),
    ]
