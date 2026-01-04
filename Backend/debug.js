// backend/debug.js
import mongoose from 'mongoose';
import 'dotenv/config';

const debugDatabase = async () => {
  console.log('🔍 DEBUGGING DATABASE CONNECTION');
  
  try {
    // 1. Check environment variables
    console.log('\n1. Checking environment variables:');
    console.log('MONGODB_URL exists:', !!process.env.MONGODB_URL);
    if (process.env.MONGODB_URL) {
      // Hide password in logs
      const maskedUrl = process.env.MONGODB_URL.replace(/:[^:@]+@/, ':****@');
      console.log('MONGODB_URL:', maskedUrl);
    }
    console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
    
    // 2. Test MongoDB connection
    console.log('\n2. Testing MongoDB connection...');
    
    const options = {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };
    
    await mongoose.connect(process.env.MONGODB_URL, options);
    console.log('✅ MongoDB connected successfully!');
    
    // 3. Check database and collections
    console.log('\n3. Checking database info:');
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('Collections in database:', collections.map(c => c.name));
    
    // 4. Check if users collection exists
    const usersCollection = collections.find(c => c.name === 'users');
    if (usersCollection) {
      console.log('✅ Users collection exists');
      
      // Count documents
      const count = await db.collection('users').countDocuments();
      console.log(`Total users: ${count}`);
      
      // Show sample users
      if (count > 0) {
        const sampleUsers = await db.collection('users').find().limit(3).toArray();
        console.log('Sample users:', sampleUsers.map(u => ({
          _id: u._id,
          email: u.email,
          username: u.username
        })));
      }
    } else {
      console.log('❌ Users collection does not exist');
    }
    
    // 5. Test creating a user directly
    console.log('\n4. Testing user creation...');
    
    const testUser = {
      name: 'Debug Test',
      email: `debug${Date.now()}@test.com`,
      username: `debuguser${Date.now()}`,
      password: 'hashed_password_placeholder',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    try {
      const result = await db.collection('users').insertOne(testUser);
      console.log('✅ Direct user creation successful:', result.insertedId);
      
      // Clean up
      await db.collection('users').deleteOne({ _id: result.insertedId });
      console.log('✅ Test user cleaned up');
    } catch (insertError) {
      console.error('❌ Direct user creation failed:', insertError.message);
      console.error('Error code:', insertError.code);
      console.error('Error name:', insertError.name);
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ DEBUG FAILED:');
    console.error('Error:', error.message);
    console.error('Error name:', error.name);
    console.error('Error code:', error.code);
    
    if (error.name === 'MongoServerSelectionError') {
      console.error('\n🔧 MongoDB Connection Issues:');
      console.error('1. Check your MONGODB_URL in .env file');
      console.error('2. Make sure MongoDB Atlas IP whitelist includes your IP');
      console.error('3. Check if your password contains special characters (encode them)');
      console.error('4. Try connecting with MongoDB Compass');
    }
    
    process.exit(1);
  }
};

debugDatabase();