from django.urls import path
from .views import interaction_create, menu_list, order_list, create_order, order_detail, update_order_status, order_active, tables_status, review_check, analytics_overview, review_create, staff_data, device_event

urlpatterns = [
    path('menu/', menu_list, name='menu-list'),
    path('orders/', order_list, name='order-list'),
    path('orders/create/', create_order, name='create-order'),
    path('orders/active/', order_active, name='order-active'),
    path('orders/<int:order_id>/', order_detail, name='order-detail'),
    path('orders/<int:order_id>/update_status/', update_order_status, name='update-order-status'),
    path('tables/status/', tables_status, name='tables-status'),
    path('reviews/check/<int:desk_number>/', review_check, name='review-check'),
    path('analytics/overview/', analytics_overview, name='analytics-overview'),
    path('interactions/', interaction_create, name='interaction-create'),
    path('reviews/', review_create, name='review_create'),
    path('staff/', staff_data, name='staff_data'),
    path('events/', device_event, name='device-event'),
]
