import { Injectable, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationService implements OnModuleInit {
  private isInitialized = false;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    try {
      const credentialsJson = this.configService.get<string>('FIREBASE_CREDENTIALS_JSON');
      if (!credentialsJson) {
        console.warn('FIREBASE_CREDENTIALS_JSON not found. Notification Service running in mock/sandbox mode.');
        return;
      }

      const serviceAccount = JSON.parse(credentialsJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log('Firebase Admin SDK successfully initialized.');
      this.isInitialized = true;
    } catch (err) {
      console.error('Failed to initialize Firebase Admin SDK:', err.message);
    }
  }

  /**
   * Dispatches push notification payload to Firebase Cloud Messaging (FCM)
   */
  async sendPushNotification(
    token: string,
    title: string,
    body: string,
    data?: Record<string, string>,
  ): Promise<boolean> {
    if (!this.isInitialized) {
      console.log(`[Notification Sandbox Mode] Target: "${token}" | Title: "${title}" | Body: "${body}" | Data:`, data);
      return true;
    }

    try {
      await admin.messaging().send({
        token,
        notification: { title, body },
        data: data || {},
      });
      return true;
    } catch (err) {
      console.error(`Firebase push dispatch failed for token "${token}":`, err.message);
      return false;
    }
  }
}
