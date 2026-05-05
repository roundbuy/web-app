/**
 * Notification Service
 * Handles all notification-related API calls for the mobile-app context
 */

import apiClient from './api';

/**
 * Get user's notifications with pagination
 * @param {Object} params - Query parameters
 * @param {number} params.limit - Items per page (default: 50)
 * @param {number} params.offset - Offset for pagination (default: 0)
 * @returns {Promise} API response
 */
const getNotifications = async (params = {}) => {
  const { limit = 50, offset = 0 } = params;
  return apiClient.get('/notifications', { params: { limit, offset } });
};

/**
 * Get unread notification count
 * @returns {Promise} API response
 */
const getUnreadCount = async () => {
  return apiClient.get('/notifications/unread-count');
};

/**
 * Mark a notification as read
 * @param {number|string} id - Notification ID
 * @returns {Promise} API response
 */
const markAsRead = async (id) => {
  return apiClient.put(`/notifications/${id}/read`);
};

/**
 * Mark a notification as clicked
 * @param {number|string} id - Notification ID
 * @returns {Promise} API response
 */
const markAsClicked = async (id) => {
  return apiClient.put(`/notifications/${id}/clicked`);
};

/**
 * Mark all notifications as read
 * @returns {Promise} API response
 */
const markAllAsRead = async () => {
  return apiClient.put('/notifications/read-all');
};

/**
 * Delete a notification
 * @param {number|string} id - Notification ID
 * @returns {Promise} API response
 */
const deleteNotification = async (id) => {
  return apiClient.delete(`/notifications/${id}`);
};

/**
 * Register device token for push notifications
 * @param {Object} tokenData - Token data
 * @param {string} tokenData.deviceToken - FCM/APNS token
 * @param {string} tokenData.platform - 'ios' or 'android' or 'web'
 * @param {string} tokenData.deviceId - Unique device ID
 * @param {string} tokenData.deviceName - Human readable device name
 * @returns {Promise} API response
 */
const registerDeviceToken = async (tokenData) => {
  return apiClient.post('/notifications/device-token', tokenData);
};

export default {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAsClicked,
  markAllAsRead,
  deleteNotification,
  registerDeviceToken
};
