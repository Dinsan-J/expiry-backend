const mongoose = require('mongoose');
require('dotenv').config();

const uri = process.env.MONGODB_URI;

console.log('Testing connection to:', uri.replace(/:([^@]+)@/, ':****@')); // Hide password in log

mongoose.connect(uri)
  .then(() => {
    console.log('✅ Successfully connected to MongoDB!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Connection failed:');
    console.error(err.message);
    if (err.message.includes('bad auth')) {
      console.log('\nTip: This usually means the username or password in your .env file is incorrect.');
    } else if (err.message.includes('ETIMEDOUT')) {
      console.log('\nTip: This usually means your IP address is not whitelisted in MongoDB Atlas.');
    }
    process.exit(1);
  });
