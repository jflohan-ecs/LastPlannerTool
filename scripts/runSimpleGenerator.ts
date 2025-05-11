import generateData from './simpleDataGenerator';

console.log('Starting the data generation process...');

// Run the data generator
generateData()
  .then(() => {
    console.log('✅ Data generation completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error generating data:', error);
    process.exit(1);
  });