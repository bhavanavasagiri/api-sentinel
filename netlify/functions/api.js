
const serverless = require('serverless-http')
const app = require('../../server/index')

const handler = serverless(app)

exports.handler = async (event, context) => {
  return handler(event, context)
}
