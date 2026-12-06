
const { processDueEndpoints } = require('../../worker/monitor')

exports.handler = async () => {
  try {
    const checked = await processDueEndpoints()

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Monitoring cycle completed.',
        endpointsChecked: checked,
      }),
    }
  } catch (error) {
    console.error('Scheduled monitoring failed:', error.message)

    return {
      statusCode: 500,
      body: 'Monitoring failed.',
    }
  }
}
