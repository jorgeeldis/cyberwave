
from django.shortcuts import render
from rest_framework.response import Response
from .serializers import MenuItemSerializer, OrderSerializer, ReviewSerializer, InteractionEventSerializer, OrderItemSerializer, OrderItemWriteSerializer, StaffSerializer
from .models import MenuItem, Order, OrderItem, Review, InteractionEvent, Staff
from rest_framework.decorators import api_view
from django.db.models import Count, Sum, F, Q, Avg
from django.utils import timezone
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

# Create your views here.
@api_view(['GET'])
def menu_list(request):
    menu_items = MenuItem.objects.filter(available=True)
    serializer = MenuItemSerializer(menu_items, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def order_list(request):
    order_items = Order.objects.all()
    serializer = OrderSerializer(order_items, many=True)
    return Response(serializer.data)

@api_view(['POST'])
def create_order(request):
    serializer = OrderSerializer(data=request.data)
    if serializer.is_valid():
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=201)
    return Response(serializer.errors, status=400)

@api_view(['GET'])
def order_detail(request, order_id):
    try:
        order = Order.objects.get(id=order_id)
        serializer = OrderSerializer(order)
        return Response(serializer.data)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)
    
@api_view(['PATCH'])
def update_order_status(request, order_id):
    try:
        order = Order.objects.get(id=order_id)
        serializer = OrderSerializer(order, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)
    
@api_view(['GET'])
def order_active(request):
    try:
        orders = Order.objects.filter(status__in=['waiting', 'preparing', 'ready', 'delivered', 'payment_pending'])
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)

@api_view(['GET'])
def tables_status(request):
    tables = {}
    for order in Order.objects.filter(status__in=['waiting', 'preparing', 'ready', 'delivered', 'payment_pending']):
        tables[order.table_number] = order.status
    return Response(tables)

@api_view(['POST'])
def interaction_create(request):
    serializer = InteractionEventSerializer(data=request.data)
    if serializer.is_valid():
        event = serializer.save()
        return Response(InteractionEventSerializer(event).data, status=201)
    return Response(serializer.errors, status=400)

@api_view(['POST'])
def review_create(request):
    serializer = ReviewSerializer(data=request.data)
    if serializer.is_valid():
        review = serializer.save()
        return Response(ReviewSerializer(review).data, status=201)
    return Response(serializer.errors, status=400)  

@api_view(['GET'])
def review_check(request, desk_number):
    try:
        order = Order.objects.filter(desk_number=desk_number, status='completed').last()
        if order:
            review = order.reviews.first()
            if review:
                serializer = ReviewSerializer(review)
                return Response(serializer.data)
        return Response({'message': 'No review found for this order'}, status=404)
    except Order.DoesNotExist:
        return Response({'error': 'Order not found'}, status=404)
    
@api_view(['GET'])
def staff_data(request):
    staff_data = Staff.objects.all()
    serializer = StaffSerializer(staff_data, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def analytics_overview(request):
    orders = Order.objects.all()
    orderitems = OrderItem.objects.all()
    active_orders = orders.exclude(status__in=['completed', 'cancelled']).count()
    total_orders = orders.count()
    popular_items = (
        OrderItem.objects
        .values('menu_item__name')
        .annotate(total_qty=Sum('quantity'))
        .order_by('-total_qty')[:5]
    )
    # Reviews grouped by type with average rating

    reviews = (
        Review.objects
        .values('review_type')
        .annotate(count=Count('id'), avg_rating=Avg('rating'))
    )
    # Peak hours
    hour_buckets = {
        'morning': Q(timestamp__hour__gte=6, timestamp__hour__lt=12),
        'afternoon': Q(timestamp__hour__gte=12, timestamp__hour__lt=17),
        'evening': Q(timestamp__hour__gte=17, timestamp__hour__lt=21),
        'night': Q(timestamp__hour__gte=21) | Q(timestamp__hour__lt=6),
    }
    peak_hours = {
        label: orders.filter(q).count()
        for label, q in hour_buckets.items()
    }
    # Interaction mode split
    interaction_choice = (
        orders.values('interaction_mode')
        .annotate(count=Count('id'))
    )
    # Total income
    total_income = (
        OrderItem.objects
        .exclude(order__status='cancelled')
        .aggregate(
            total=Sum(F('quantity') * F('menu_item__price'))
        )['total'] or 0
    )
    return Response({
        'active_orders': active_orders,
        'total_orders': total_orders,
        'popular_items': list(popular_items),
        'reviews': list(reviews),
        'peak_hours': peak_hours,
        'interaction_choice': list(interaction_choice),
        'total_income': float(total_income),
    })

@api_view(['POST'])
def device_event(request):
    event_type = request.data.get('event')  # 'presence', 'voice_command', 'no_presence'
    payload = request.data.get('payload')
    
    # Broadcast to Angular via WebSocket channel
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        'kiosk',
        {
            'type': 'device.event',
            'event': event_type,
            'payload': payload
        }
    )
    
    return Response({'status': 'ok'})