import generateProjectData from './generateDummyData';

console.log('Starting data generation...');

// Run the data generator
generateProjectData()
  .then(() => {
    console.log('Data generation completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error generating data:', error);
    process.exit(1);
  });