const cron = require('node-cron');
const Batch = require('../models/Batch');
const { sendPushNotification } = require('./notificationService');

const initCronJobs = () => {
  // Run every day at 00:00 (midnight)
  cron.schedule('0 0 * * *', async () => {
    console.log('[Cron Service] Checking for expiring batches...');

    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);

    try {
      // Find batches expiring in exactly 3 days
      const expiringBatches = await Batch.find({
        expiryDate: {
          $gte: new Date(threeDaysFromNow.setHours(0,0,0,0)),
          $lte: new Date(threeDaysFromNow.setHours(23,59,59,999))
        }
      }).populate('productId');

      for (const batch of expiringBatches) {
        const productName = batch.productId.name;
        await sendPushNotification(
          '⚠️ Expiry Warning',
          `${productName} is expiring in 3 days!`,
          null // Broadcast to all for now or specific user token
        );
      }
    } catch (error) {
      console.error('[Cron Service] Error checking expiries:', error.message);
    }
  });

  console.log('[Cron Service] Cron jobs initialized.');
};

module.exports = { initCronJobs };
