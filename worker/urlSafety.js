
const dns = require('node:dns').promises
const ipaddr = require('ipaddr.js')

function isPublicIp(address) {
  try {
    let parsed = ipaddr.parse(address)

    if (
      parsed.kind() === 'ipv6' &&
      parsed.isIPv4MappedAddress()
    ) {
      parsed = parsed.toIPv4Address()
    }

    return parsed.range() === 'unicast'
  } catch {
    return false
  }
}

async function validatePublicUrl(value) {
  let parsedUrl

  try {
    parsedUrl = new URL(value)
  } catch {
    throw new Error('Invalid URL.')
  }

  if (
    parsedUrl.protocol !== 'http:' &&
    parsedUrl.protocol !== 'https:'
  ) {
    throw new Error('Only HTTP and HTTPS URLs are allowed.')
  }

  if (parsedUrl.username || parsedUrl.password) {
    throw new Error('URLs must not contain credentials.')
  }

  const hostname = parsedUrl.hostname
    .toLowerCase()
    .replace(/^\[|\]$/g, '')

  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost')
  ) {
    throw new Error('Localhost URLs are not allowed.')
  }

  let addresses

  if (ipaddr.isValid(hostname)) {
    addresses = [{
      address: hostname,
      family: ipaddr.parse(hostname).kind() === 'ipv4' ? 4 : 6,
    }]
  } else {
    try {
      addresses = await dns.lookup(hostname, {
        all: true,
        verbatim: true,
      })
    } catch {
      throw new Error('Could not resolve the URL hostname.')
    }
  }

  if (
    addresses.length === 0 ||
    addresses.some(
      (entry) => !isPublicIp(entry.address)
    )
  ) {
    throw new Error(
      'The URL must resolve only to public IP addresses.'
    )
  }

  return {
    url: parsedUrl,
    addresses,
  }
}

module.exports = {
  validatePublicUrl,
}

