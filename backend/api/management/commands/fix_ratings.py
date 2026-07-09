import random
from django.core.management.base import BaseCommand
from django.db import transaction
from api.models import Review


def ratings_for_target(target: float, count: int) -> list[int]:
    """
    Generate `count` integer ratings (1-5) whose mean is as close to
    `target` as possible, using a weighted distribution that keeps a
    realistic tail while hitting the target.
    """
    # Derive 5/4 split from target, keeping a small realistic tail
    tail = [1, 1, 2, 2, 3, 3, 3]             # small noise tail
    tail_sum = sum(tail)
    remaining = count - len(tail)

    # x * 5 + (1-x) * 4 = adjusted_target
    adjusted = (target * count - tail_sum) / remaining
    adjusted = max(4.0, min(5.0, adjusted))  # clamp to [4, 5]
    pct_five = adjusted - 4.0               # e.g. 0.8 → 80% fives

    ratings = tail + [
        5 if random.random() < pct_five else 4
        for _ in range(remaining)
    ]
    random.shuffle(ratings)
    return ratings


class Command(BaseCommand):
    help = 'Redistribute review ratings to hit target averages'

    def add_arguments(self, parser):
        parser.add_argument('--pre-dine-target',  type=float, default=4.8)
        parser.add_argument('--post-dine-target', type=float, default=4.7)

    def handle(self, *args, **options):
        pre_target  = options['pre_dine_target']
        post_target = options['post_dine_target']

        for review_type, target in [('pre_dine', pre_target), ('post_dine', post_target)]:
            reviews = list(Review.objects.filter(review_type=review_type))
            if not reviews:
                self.stdout.write(f'No {review_type} reviews found, skipping.')
                continue

            new_ratings = ratings_for_target(target, len(reviews))

            with transaction.atomic():
                for review, rating in zip(reviews, new_ratings):
                    review.rating = rating
                Review.objects.bulk_update(reviews, ['rating'])

            actual_avg = sum(r.rating for r in reviews) / len(reviews)
            self.stdout.write(self.style.SUCCESS(
                f'{review_type}: {len(reviews)} reviews updated — '
                f'target {target}, actual avg {actual_avg:.2f}'
            ))
