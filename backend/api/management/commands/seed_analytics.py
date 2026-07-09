import random
from datetime import datetime, timedelta, timezone
from django.core.management.base import BaseCommand
from django.db import connection
from api.models import MenuItem, Order, OrderItem, Review


# Peak hour weights: index = hour (0-23), value = relative probability
HOUR_WEIGHTS = [
    0, 0, 0, 0, 0, 0,   # 0-5  closed
    0, 1, 2, 2, 1, 2,   # 6-11 breakfast trickle
    5, 8, 7, 4, 3, 4,   # 12-17 lunch peak
    7, 9, 8, 5, 2, 1,   # 18-23 dinner peak
]

# Weekday multiplier (Mon=0 ... Sun=6)
DAY_WEIGHTS = [0.6, 0.7, 0.8, 0.9, 1.2, 1.5, 1.4]

STATUS_FINAL = ['completed', 'cancelled']
STATUS_WEIGHTS = [90, 10]  # 90% completed, 10% cancelled

INTERACTION_WEIGHTS = [70, 30]  # 70% touch, 30% voice

# Rating distribution skewed positive (1..5)
PRE_DINE_WEIGHTS  = [3, 5, 15, 35, 42]
POST_DINE_WEIGHTS = [2, 4, 12, 38, 44]  # post-dine slightly more positive

PRE_DINE_RATE  = 0.75   # 75% of completed orders get a pre-dine review
POST_DINE_RATE = 0.55   # 55% of those also get a post-dine review


def reset_sequences():
    tables = ['api_order', 'api_orderitem', 'api_review']
    with connection.cursor() as cursor:
        for table in tables:
            cursor.execute(
                "DELETE FROM sqlite_sequence WHERE name = %s", [table]
            )


def weighted_hour() -> int:
    return random.choices(range(24), weights=HOUR_WEIGHTS)[0]


def random_timestamp(day_offset: int) -> datetime:
    now = datetime.now(timezone.utc)
    base = now - timedelta(days=day_offset)
    hour = weighted_hour()
    minute = random.randint(0, 59)
    second = random.randint(0, 59)
    return base.replace(hour=hour, minute=minute, second=second, microsecond=0)


def set_timestamp(model_class, pk, ts):
    model_class.objects.filter(pk=pk).update(timestamp=ts)


class Command(BaseCommand):
    help = 'Seed realistic orders and reviews for analytics'

    def add_arguments(self, parser):
        parser.add_argument('--days', type=int, default=35)
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Delete all existing orders/reviews and reset auto-increment IDs',
        )

    def handle(self, *args, **options):
        days = options['days']

        if options['clear']:
            count, _ = Order.objects.all().delete()
            Review.objects.all().delete()
            reset_sequences()
            self.stdout.write(self.style.WARNING(
                f'Cleared {count} orders, all reviews, and reset ID sequences.'
            ))

        menu_items = list(MenuItem.objects.filter(available=True))
        if not menu_items:
            self.stderr.write('No menu items found — add menu items first.')
            return

        orders_created = 0
        pre_reviews = 0
        post_reviews = 0

        for day_offset in range(days, 0, -1):
            weekday = (datetime.now() - timedelta(days=day_offset)).weekday()
            day_mult = DAY_WEIGHTS[weekday]
            n_orders = round(random.randint(8, 20) * day_mult)

            for _ in range(n_orders):
                ts = random_timestamp(day_offset)
                status = random.choices(STATUS_FINAL, weights=STATUS_WEIGHTS)[0]
                mode = random.choices(['touch', 'voice'], weights=INTERACTION_WEIGHTS)[0]

                order = Order.objects.create(
                    table_number=random.randint(1, 9),
                    status=status,
                    interaction_mode=mode,
                )
                set_timestamp(Order, order.pk, ts)

                items = random.sample(menu_items, k=min(random.randint(1, 3), len(menu_items)))
                for item in items:
                    OrderItem.objects.create(
                        order=order,
                        menu_item=item,
                        quantity=random.randint(1, 3),
                    )

                orders_created += 1

                if status != 'completed':
                    continue

                # Pre-dine review — placed a few minutes after ordering
                if random.random() < PRE_DINE_RATE:
                    rating = random.choices(range(1, 6), weights=PRE_DINE_WEIGHTS)[0]
                    pre = Review.objects.create(order=order, rating=rating, review_type='pre_dine')
                    set_timestamp(Review, pre.pk, ts + timedelta(minutes=random.randint(2, 8)))
                    pre_reviews += 1

                    # Post-dine review — placed 30–90 min after ordering (after the meal)
                    if random.random() < POST_DINE_RATE:
                        rating = random.choices(range(1, 6), weights=POST_DINE_WEIGHTS)[0]
                        post = Review.objects.create(order=order, rating=rating, review_type='post_dine')
                        set_timestamp(Review, post.pk, ts + timedelta(minutes=random.randint(30, 90)))
                        post_reviews += 1

        self.stdout.write(self.style.SUCCESS(
            f'Done — {orders_created} orders, '
            f'{pre_reviews} pre-dine reviews, '
            f'{post_reviews} post-dine reviews '
            f'over {days} days.'
        ))
