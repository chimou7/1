// config/mongodb.js - SIMPLE VERSION
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const mongoURL = process.env.MONGODB_URL;
    
    if (!mongoURL) {
      console.error('❌ MONGODB_URL is missing in .env file');
      process.exit(1);
    }
    
    console.log('🔗 Connecting to MongoDB...');
    
    // Simple connection - no options needed for Mongoose 6+
    await mongoose.connect(mongoURL);
    
    console.log('✅ MongoDB Connected Successfully!');
    console.log(`   Database: ${mongoose.connection.db.databaseName}`);
    
    // Test the connection
    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connection established');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });
    
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    
    // Try alternative connection method
    console.log('🔄 Trying alternative connection method...');
    try {
      // Try with a timeout and simple options
      await mongoose.connect(mongoURL, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
      console.log('✅ Connected with alternative method!');
    } catch (err2) {
      console.error('❌ Alternative connection also failed:', err2.message);
      console.error('\n🔧 Check your MongoDB Atlas:');
      console.error('   1. Make sure cluster is running');
      console.error('   2. Check username/password');
      console.error('   3. Add your IP to Network Access');
      console.error('   4. Database name should be: e-commerce');
      process.exit(1);
    }
  }
};

export default connectDB;