const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connect = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDb Connected: ${connect.connection.host} `);
    console.log(`Database Name: ${connect.connection.name}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    // -- Exit process with failure --
    process.exit(1);
  }
};

// --Handle database connection events--
mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

module.exports = connectDB;
