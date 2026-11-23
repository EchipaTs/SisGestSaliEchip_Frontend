// Modelul notificărilor, după entitatea Notification din backend
export interface UserNotification {
  notificationId: number;
  userId: number;
  message: string;
  createdAt: string;
  isRead: boolean;
}
