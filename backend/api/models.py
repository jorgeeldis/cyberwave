from django.db import models

# Create your models here.
class Staff(models.Model):
    name = models.CharField(max_length=100)
    code = models.IntegerField()

    def __str__(self):
        return self.name

class InteractionEvent(models.Model):
    order = models.ForeignKey('Order', related_name='interaction_events', on_delete=models.CASCADE, null=True, blank=True)
    event_type = models.CharField(max_length=50)  # e.g., 'order_placed', 'item_added', 'item_removed', 'order_cancelled'
    timestamp = models.DateTimeField(auto_now_add=True)
    duration = models.FloatField(null=True, blank=True)  # Duration in seconds for the interaction

    def __str__(self):
        order_ref = self.order.id if self.order else 'N/A'
        return f"InteractionEvent {self.id} - Order {order_ref} - {self.event_type}"

class MenuItem(models.Model):
    section = models.CharField(max_length=50)
    name = models.CharField(max_length=100)
    description = models.TextField()
    price = models.DecimalField(max_digits=6, decimal_places=2)
    image_url = models.URLField(blank=True, null=True)
    available = models.BooleanField(default=True)

    def __str__(self):
        return self.name

class Order(models.Model):
    table_number = models.IntegerField()
    status = models.CharField(max_length=20, default='waiting', choices=[
        ('waiting', 'Waiting'),
        ('preparing', 'Preparing'),
        ('ready', 'Ready'),
        ('delivered', 'Delivered'),
        ('payment_pending', 'Payment Pending'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled')
    ])
    interaction_mode = models.CharField(max_length=20, default='touch')  # touch, speak
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order {self.id} - Table {self.table_number}"  # remove customer_name

class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='order_items', on_delete=models.CASCADE)
    menu_item = models.ForeignKey('MenuItem', related_name='order_items', on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)

    def __str__(self):
        return f"OrderItem {self.id} - Order {self.order.id}"

class Review(models.Model):
    order = models.ForeignKey('Order', related_name='reviews', on_delete=models.CASCADE)
    rating = models.IntegerField()  # 1 to 5
    comment = models.TextField(blank=True, null=True)
    review_type = models.CharField(max_length=20, default='pre_dine')  # pre-dine, post-dine
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Review {self.id} - Order {self.order.id} - Rating {self.rating}"