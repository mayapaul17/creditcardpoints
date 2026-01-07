import fs from 'fs'
import https from 'https'

function parseCSVLine(line) {
  const result = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  result.push(cur)
  return result
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchText(res.headers.location))
      }
      if (res.statusCode !== 200) {
        return reject(new Error('Failed to fetch: ' + url + ' status ' + res.statusCode))
      }
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => resolve(data))
    }).on('error', reject)
  })
}

async function main() {
  try {
    console.log('Fetching OurAirports CSV...')
    const our = await fetchText('https://davidmegginson.github.io/ourairports-data/airports.csv')
    const lines = our.split('\n').filter(Boolean)
    const headers = parseCSVLine(lines[0])
    const idxName = headers.indexOf('name')
    const idxIATA = headers.indexOf('iata_code')
    const idxLat = headers.indexOf('latitude_deg')
    const idxLon = headers.indexOf('longitude_deg')
    const parsed = []
    const coords = {}
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i])
      const code = (cols[idxIATA] || '').trim()
      const name = (cols[idxName] || '').trim()
      const lat = parseFloat(cols[idxLat])
      const lon = parseFloat(cols[idxLon])
      if (code && code !== '' && code !== '\\N') {
        const up = code.toUpperCase()
        parsed.push({ code: up, name: `${name} (${up})`, lat: isNaN(lat) ? null : lat, lon: isNaN(lon) ? null : lon })
        if (!isNaN(lat) && !isNaN(lon)) coords[up] = [lat, lon]
      }
    }
    console.log('Writing public/data/airports.json with', parsed.length, 'entries')
    fs.writeFileSync('public/data/airports.json', JSON.stringify(parsed, null, 2))
    console.log('Done')
  } catch (e) {
    console.error('Failed to fetch or write airports:', e.message)
    process.exit(1)
  }
}

main()
