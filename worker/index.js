
const cron = require('node-cron')
const { processDueEndpoints } = require('./monitor')

async function runMonitoring() {
  try {
    await processDueEndpoints()
  } catch (error) {
    console.error('Worker execution failed:', error.message)
  }
}

if (require.main === module) {
  console.log('API Sentinel monitoring worker started.')

  // Run immediately when the worker starts.
  runMonitoring()

  // Then check every 30 seconds.
  cron.schedule('*/30 * * * * *', runMonitoring)
}
