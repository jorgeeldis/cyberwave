import { Injectable } from '@angular/core';
import { HttpClient} from '@angular/common/http';
import { Observable } from 'rxjs';
import { MenuItem, Order, TableStatus, AnalyticsOverview, Review, Staff } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
    private baseUrl = `${window.location.protocol}//${window.location.host}/api`;

    constructor(private http: HttpClient) {}

    menu(): Observable<MenuItem[]> {
        return this.http.get<MenuItem[]>(`${this.baseUrl}/menu/`);
    }

    staff(): Observable<Staff[]> {
        return this.http.get<Staff[]>(`${this.baseUrl}/staff/`);
    }

    orders(): Observable<Order[]> {
        return this.http.get<Order[]>(`${this.baseUrl}/orders/`);
    }

    activeOrders(): Observable<Order[]> {
        return this.http.get<Order[]>(`${this.baseUrl}/orders/active/`);
    }

    orderDetail(orderId: number): Observable<Order> {
        return this.http.get<Order>(`${this.baseUrl}/orders/${orderId}/`);
    }

    getTableStatus(): Observable<TableStatus> {
        return this.http.get<TableStatus>(`${this.baseUrl}/tables/status/`);
    }

    getAnalyticsOverview(): Observable<AnalyticsOverview> {
        return this.http.get<AnalyticsOverview>(`${this.baseUrl}/analytics/overview/`);
    }

    createOrder(orderData: any): Observable<Order> {
        return this.http.post<Order>(`${this.baseUrl}/orders/create/`, orderData);
    }

    updateOrderStatus(orderId: number, newStatus: string): Observable<Order> {
        return this.http.patch<Order>(`${this.baseUrl}/orders/${orderId}/update_status/`, { status: newStatus });
    }

    logInteraction(interactionData: any): Observable<any> {
        return this.http.post(`${this.baseUrl}/interactions/`, interactionData);
    }

    createReview(reviewData: any): Observable<Review> {
        return this.http.post<Review>(`${this.baseUrl}/reviews/`, reviewData);
    }

    checkReview(deskNumber: number): Observable<{ active: boolean }> {
    return this.http.get<{ active: boolean }>(`${this.baseUrl}/reviews/check/${deskNumber}/`);
}
}