export interface Notification {
    id: number;
    message: string;
    createdAt: string | Date;
    status: 'UNREAD' | 'READ';
}