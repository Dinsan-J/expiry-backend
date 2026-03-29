const { Expo } = require('expo-server-sdk');
const PushToken = require('../models/PushToken');

let expo = new Expo();

const sendPushToAll = async (title, body) => {
  const tokens = await PushToken.find({});
  const pushTokens = tokens.map(t => t.token);

  if (pushTokens.length === 0) {
    console.log('[Notification Service] No tokens registered. Skipping push.');
    return;
  }

  let messages = [];
  for (let pushToken of pushTokens) {
    if (!Expo.isExpoPushToken(pushToken)) {
      console.error(`Push token ${pushToken} is not a valid Expo push token`);
      continue;
    }
    messages.push({
      to: pushToken,
      sound: 'default',
      title: title,
      body: body,
      data: { withSome: 'data' },
    });
  }

  let chunks = expo.chunkPushNotifications(messages);
  let tickets = [];

  for (let chunk of chunks) {
    try {
      let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    } catch (error) {
      console.error('Error sending notification chunk:', error);
    }
  }
};

const sendPushNotification = async (title, body, token) => {
  console.log(`[Notification Service] Sending push notification:
    Title: ${title}
    Body: ${body}
    To: ${token || 'All Registered Tokens'}`);

  if (!token) {
    return await sendPushToAll(title, body);
  }

  if (!Expo.isExpoPushToken(token)) {
    console.error(`Push token ${token} is not a valid Expo push token`);
    return false;
  }

  try {
    const response = await expo.sendPushNotificationsAsync([
      { to: token, title, body, sound: 'default' }
    ]);
    return true;
  } catch (error) {
    console.error('Error sending single notification:', error);
    return false;
  }
};

module.exports = { sendPushNotification, sendPushToAll };
