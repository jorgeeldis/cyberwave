export interface MenuItem {
  id: number;
  section: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  available: boolean;
}

export interface Staff {
  name: string;
  code: string;
}

export interface OrderItem {
  id: number;
  menu_item: MenuItem;
  quantity: number;
}

export interface Order {
  id: number;
  table_number: number;
  status: OrderStatus;
  interaction_mode: 'touch' | 'voice';
  timestamp: string;
  order_items: OrderItem[];
}

export type OrderStatus =
  | 'waiting'
  | 'preparing'
  | 'ready'
  | 'delivered'
  | 'payment_pending'
  | 'completed'
  | 'cancelled';

export interface Review {
  id: number;
  order: number;
  rating: number;
  review_type: 'pre_dine' | 'post_dine';
  timestamp: string;
}

export interface InteractionEvent {
  id: number;
  order: number | null;
  event_type: string;
  duration: number | null;
  timestamp: string;
}

export interface TableStatus {
  [desk: number]: OrderStatus;
}

export interface AnalyticsOverview {
  total_orders: number;
  active_tables: number;
  popular_items: { menu_item_name: string; count: number }[];
  pre_dine_satisfaction: number;
  post_dine_satisfaction: number;
  peak_hours: { hour: number; count: number }[];
  voice_vs_touch: { voice: number; touch: number };
  total_income: number;
}