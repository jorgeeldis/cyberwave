from django.db import migrations


def rename_sections(apps, schema_editor):
    MenuItem = apps.get_model('api', 'MenuItem')
    MenuItem.objects.filter(section='sides').update(section='extras')
    MenuItem.objects.filter(section='drinks').update(section='beverages')


def reverse_rename_sections(apps, schema_editor):
    MenuItem = apps.get_model('api', 'MenuItem')
    MenuItem.objects.filter(section='extras').update(section='sides')
    MenuItem.objects.filter(section='beverages').update(section='drinks')


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0003_staff'),
    ]

    operations = [
        migrations.RunPython(rename_sections, reverse_rename_sections),
    ]
