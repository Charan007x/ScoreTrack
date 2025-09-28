const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting MERN Application...\n');

// Check if MongoDB is running
const checkMongoDB = () => {
  return new Promise((resolve) => {
    const mongoose = require('mongoose');
    mongoose.connect('mongodb://localhost:27017/batch-management', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .then(() => {
      console.log('✅ MongoDB is running');
      mongoose.disconnect();
      resolve(true);
    })
    .catch(() => {
      console.log('❌ MongoDB is not running');
      console.log('💡 Please start MongoDB first:');
      console.log('   - Windows: Run "mongod" in command prompt');
      console.log('   - macOS: Run "brew services start mongodb-community"');
      console.log('   - Linux: Run "sudo systemctl start mongod"');
      resolve(false);
    });
  });
};

// Start the application
const startApp = async () => {
  const mongoRunning = await checkMongoDB();
  
  if (!mongoRunning) {
    console.log('\n❌ Cannot start application without MongoDB');
    process.exit(1);
  }

  console.log('\n📦 Installing dependencies...');
  
  // Install root dependencies
  const rootInstall = spawn('npm', ['install'], { stdio: 'inherit' });
  
  rootInstall.on('close', (code) => {
    if (code !== 0) {
      console.log('❌ Failed to install root dependencies');
      process.exit(1);
    }
    
    // Install frontend dependencies
    console.log('📦 Installing frontend dependencies...');
    const frontendInstall = spawn('npm', ['install'], { 
      cwd: path.join(__dirname, 'frontend'),
      stdio: 'inherit' 
    });
    
    frontendInstall.on('close', (code) => {
      if (code !== 0) {
        console.log('❌ Failed to install frontend dependencies');
        process.exit(1);
      }
      
      console.log('\n🚀 Starting development servers...');
      console.log('📊 Backend will run on: http://localhost:5000');
      console.log('🌐 Frontend will run on: http://localhost:5173');
      console.log('\n⏳ Starting servers...\n');
      
      // Start both servers
      const devProcess = spawn('npm', ['run', 'dev'], { stdio: 'inherit' });
      
      devProcess.on('close', (code) => {
        console.log(`\n🛑 Application stopped with code ${code}`);
      });
    });
  });
};

startApp();
