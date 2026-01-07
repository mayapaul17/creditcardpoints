import { useState, useMemo, useEffect } from 'react'
import { Search, Plus, Trash2, Loader, Clock, ArrowLeftRight, Users, ChevronDown, Info } from 'lucide-react'

// Expanded worldwide list used as a fallback until the full dataset loads
const FALLBACK_AIRPORTS = [
  // United States (major)
  { code: 'ATL', name: 'Hartsfield-Jackson Atlanta International (ATL)' },
  { code: 'LAX', name: 'Los Angeles International (LAX)' },
  { code: 'ORD', name: "Chicago O'Hare International (ORD)" },
  { code: 'DFW', name: 'Dallas/Fort Worth International (DFW)' },
  { code: 'DEN', name: 'Denver International (DEN)' },
  { code: 'JFK', name: 'John F. Kennedy International (JFK)' },
  { code: 'SFO', name: 'San Francisco International (SFO)' },
  { code: 'SEA', name: 'Seattle-Tacoma International (SEA)' },
  { code: 'LAS', name: 'McCarran International (LAS)' },
  { code: 'MIA', name: 'Miami International (MIA)' },
  { code: 'BOS', name: 'Logan International (BOS)' },
  { code: 'PHX', name: 'Phoenix Sky Harbor International (PHX)' },
  { code: 'CLT', name: 'Charlotte Douglas International (CLT)' },
  { code: 'IAD', name: 'Washington Dulles International (IAD)' },
  { code: 'EWR', name: 'Newark Liberty International (EWR)' },
  { code: 'MCO', name: 'Orlando International (MCO)' },
  { code: 'MSP', name: 'Minneapolis-Saint Paul International (MSP)' },
  { code: 'DTW', name: 'Detroit Metropolitan (DTW)' },
  { code: 'PHL', name: 'Philadelphia International (PHL)' },
  { code: 'LGA', name: 'LaGuardia (LGA)' },
  { code: 'SLC', name: 'Salt Lake City International (SLC)' },
  { code: 'SAN', name: 'San Diego International (SAN)' },
  { code: 'TPA', name: 'Tampa International (TPA)' },
  { code: 'AUS', name: 'Austin-Bergstrom International (AUS)' },
  { code: 'MCI', name: 'Kansas City International (MCI)' },
  { code: 'RDU', name: 'Raleigh-Durham International (RDU)' },
  { code: 'SJC', name: 'Norman Y. Mineta San Jose International (SJC)' },
  { code: 'SMF', name: 'Sacramento International (SMF)' },

  // North America - Canada & Mexico
  { code: 'YYZ', name: 'Toronto Pearson (YYZ)' },
  { code: 'YVR', name: 'Vancouver (YVR)' },
  { code: 'YUL', name: 'Montreal Trudeau (YUL)' },
  { code: 'YYC', name: 'Calgary (YYC)' },
  { code: 'MEX', name: 'Mexico City (MEX)' },
  { code: 'CUN', name: 'Cancún (CUN)' },

  // Europe
  { code: 'LHR', name: 'London Heathrow (LHR)' },
  { code: 'LGW', name: 'London Gatwick (LGW)' },
  { code: 'CDG', name: 'Paris Charles de Gaulle (CDG)' },
  { code: 'AMS', name: 'Amsterdam Schiphol (AMS)' },
  { code: 'FRA', name: 'Frankfurt (FRA)' },
  { code: 'MAD', name: 'Madrid Barajas (MAD)' },
  { code: 'BCN', name: 'Barcelona El Prat (BCN)' },
  { code: 'MUC', name: 'Munich (MUC)' },
  { code: 'ZRH', name: 'Zurich (ZRH)' },
  { code: 'VIE', name: 'Vienna (VIE)' },
  { code: 'CPH', name: 'Copenhagen (CPH)' },
  { code: 'DUB', name: 'Dublin (DUB)' },
  { code: 'ARN', name: 'Stockholm Arlanda (ARN)' },
  { code: 'OSL', name: 'Oslo Gardermoen (OSL)' },

  // Middle East
  { code: 'DXB', name: 'Dubai International (DXB)' },
  { code: 'DOH', name: 'Doha Hamad (DOH)' },
  { code: 'AUH', name: 'Abu Dhabi (AUH)' },
  { code: 'TLV', name: 'Tel Aviv Ben Gurion (TLV)' },

  // Africa
  { code: 'JNB', name: 'Johannesburg O.R. Tambo (JNB)' },
  { code: 'CPT', name: 'Cape Town (CPT)' },
  { code: 'NBO', name: 'Nairobi Jomo Kenyatta (NBO)' },
  { code: 'CAI', name: 'Cairo (CAI)' },

  // South America
  { code: 'GRU', name: 'São Paulo Guarulhos (GRU)' },
  { code: 'EZE', name: 'Buenos Aires Ezeiza (EZE)' },
  { code: 'BOG', name: 'Bogotá El Dorado (BOG)' },
  { code: 'LIM', name: 'Lima Jorge Chávez (LIM)' },
  { code: 'SCL', name: 'Santiago (SCL)' },

  // Asia & Oceania
  { code: 'HND', name: 'Tokyo Haneda (HND)' },
  { code: 'NRT', name: 'Tokyo Narita (NRT)' },
  { code: 'ICN', name: 'Seoul Incheon (ICN)' },
  { code: 'PVG', name: 'Shanghai Pudong (PVG)' },
  { code: 'PEK', name: 'Beijing Capital (PEK)' },
  { code: 'HKG', name: 'Hong Kong International (HKG)' },
  { code: 'SIN', name: 'Singapore Changi (SIN)' },
  { code: 'BKK', name: 'Bangkok Suvarnabhumi (BKK)' },
  { code: 'KUL', name: 'Kuala Lumpur (KUL)' },
  { code: 'BOM', name: 'Mumbai Chhatrapati Shivaji (BOM)' },
  { code: 'DEL', name: 'Delhi Indira Gandhi (DEL)' },
  { code: 'BLR', name: 'Bengaluru Kempegowda (BLR)' },
  { code: 'HYD', name: 'Hyderabad (HYD)' },
  { code: 'DPS', name: 'Bali Denpasar (DPS)' },
  { code: 'MNL', name: 'Manila Ninoy Aquino (MNL)' },
  { code: 'TPE', name: 'Taipei Taoyuan (TPE)' },
  { code: 'SYD', name: 'Sydney Kingsford Smith (SYD)' },
  { code: 'MEL', name: 'Melbourne (MEL)' },
  { code: 'AKL', name: 'Auckland (AKL)' },

  // Additional regional / popular airports
  { code: 'SVO', name: 'Moscow Sheremetyevo (SVO)' },
  { code: 'LED', name: 'St. Petersburg Pulkovo (LED)' },
  { code: 'GIG', name: 'Rio de Janeiro Galeão (GIG)' },
  { code: 'CMB', name: 'Colombo Bandaranaike (CMB)' },
  { code: 'SGN', name: 'Ho Chi Minh City (SGN)' },
  { code: 'HAN', name: 'Hanoi (HAN)' },
  { code: 'CEB', name: 'Cebu (CEB)' },
]

// Simple CSV line parser (handles quoted fields)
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

const AIRLINES = [
  'American Airlines',
  'Delta Air Lines',
  'United Airlines',
  'Southwest Airlines',
  'JetBlue Airways',
  'Alaska Airlines',
  'Spirit Airlines',
  'Frontier Airlines',
  'Hawaiian Airlines',
  'British Airways',
  'Lufthansa',
  'Air France',
  'KLM Royal Dutch Airlines',
  'Emirates',
  'Qatar Airways',
  'Turkish Airlines',
  'Singapore Airlines',
  'Cathay Pacific',
  'Japan Airlines',
  'All Nippon Airways',
  'Korean Air',
  'Air Canada',
  'Aeromexico',
  'LATAM Airlines',
  'Virgin Atlantic',
  'Iberia',
  'Swiss International Air Lines',
  'Scandinavian Airlines',
  'Finnair',
]

const CABIN_CLASSES = ['Economy', 'Premium economy', 'First class']
const BAGGAGE_OPTIONS = ['Carry-on included', '1 checked bag', '2 checked bags', 'No baggage']

// Known representative route durations (in hours) for common routes
const ROUTE_DURATIONS = {
  'JFK-LAX': 6.0,
  'LAX-JFK': 6.0,
  'JFK-SFO': 6.25,
  'SFO-JFK': 6.25,
  'JFK-MIA': 3.0,
  'MIA-JFK': 3.0,
  'JFK-ORD': 2.5,
  'ORD-JFK': 2.5,
  'LAX-ORD': 4.5,
  'ORD-LAX': 4.5,
  'SFO-ORD': 4.25,
  'ORD-SFO': 4.25,
  'ATL-LAX': 4.75,
  'LAX-ATL': 4.75,
  'DFW-LAX': 3.25,
  'LAX-DFW': 3.25,
  'DEN-LAX': 2.0,
  'LAX-DEN': 2.0,
  'AUS-LAX': 3.0,
  'LAX-AUS': 3.0,
  'AUS-ONT': 3.0,
  'ONT-AUS': 3.0,
}

// Approximate lat/lon for a subset of airports - used for distance-based fallback
const AIRPORT_COORDS = {
  JFK: [40.6413, -73.7781],
  LAX: [33.9416, -118.4085],
  SFO: [37.6213, -122.3790],
  MIA: [25.7959, -80.2870],
  ORD: [41.9742, -87.9073],
  ATL: [33.6407, -84.4277],
  DFW: [32.8998, -97.0403],
  DEN: [39.8561, -104.6737],
  AUS: [30.1944, -97.6699],
  ONT: [34.0550, -117.6009],
  SEA: [47.4502, -122.3088],
  BOS: [42.3656, -71.0096],
  IAH: [29.9902, -95.3368],
  MSP: [44.8830, -93.2169],
  CLT: [35.2140, -80.9431],
  PHX: [33.4353, -112.0060],
  SAN: [32.7338, -117.1933],
  TPA: [27.9755, -82.5332],
}

function haversineDistance([lat1, lon1], [lat2, lon2]) {
  const toRad = (v) => (v * Math.PI) / 180
  const R = 6371 // km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export default function FlightSearch({ flights, setFlights, creditCards, setActiveTab }) {
  // airports state: start with fallback, then attempt to load a worldwide dataset at runtime
  const [airports, setAirports] = useState(FALLBACK_AIRPORTS)
  const [airportCoordsMap, setAirportCoordsMap] = useState({ ...AIRPORT_COORDS })

  useEffect(() => {
    // Prefer a local bundled copy first (public/data/airports.json). If missing or empty,
    // fall back to remote sources (OurAirports, then OpenFlights).
    const localUrl = '/data/airports.json'
    fetch(localUrl)
      .then(r => r.ok ? r.json() : null)
      .then(json => {
        if (Array.isArray(json) && json.length > 0) {
          const coords = { ...AIRPORT_COORDS }
          json.forEach(a => { if (a.lat && a.lon) coords[a.code] = [a.lat, a.lon] })
          setAirports(json)
          setAirportCoordsMap(coords)
          return
        }

        // local missing or empty — try remote sources
        const tryOurAirports = () => {
          const url = 'https://davidmegginson.github.io/ourairports-data/airports.csv'
          return fetch(url).then(r => r.text()).then(text => {
            const lines = text.split('\n').filter(Boolean)
            if (lines.length < 2) return []
            const headers = parseCSVLine(lines[0])
            const idxName = headers.indexOf('name')
            const idxIATA = headers.indexOf('iata_code')
            const idxLat = headers.indexOf('latitude_deg')
            const idxLon = headers.indexOf('longitude_deg')
            if (idxIATA === -1 || idxName === -1) return []

            const parsed = []
            const coords = { ...AIRPORT_COORDS }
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
            return { parsed, coords }
          })
        }

        const tryOpenFlights = () => {
          const url = 'https://raw.githubusercontent.com/jpatokal/openflights/master/data/airports.dat'
          return fetch(url).then(r => r.text()).then(text => {
            const lines = text.split('\n').filter(Boolean)
            if (lines.length === 0) return []
            const parsed = []
            const coords = { ...AIRPORT_COORDS }
            for (let i = 0; i < lines.length; i++) {
              const cols = parseCSVLine(lines[i])
              const name = (cols[1] || '').trim()
              const iata = (cols[4] || '').trim()
              const lat = parseFloat(cols[6])
              const lon = parseFloat(cols[7])
              if (iata && iata !== '' && iata !== '\\N') {
                const up = iata.toUpperCase()
                parsed.push({ code: up, name: `${name} (${up})`, lat: isNaN(lat) ? null : lat, lon: isNaN(lon) ? null : lon })
                if (!isNaN(lat) && !isNaN(lon)) coords[up] = [lat, lon]
              }
            }
            return { parsed, coords }
          })
        }

        tryOurAirports()
          .then(result => {
            if (result && result.parsed && result.parsed.length > 0) {
              setAirports(result.parsed)
              setAirportCoordsMap(result.coords)
            } else {
              return tryOpenFlights()
            }
          })
          .then(result => {
            if (result && result.parsed && result.parsed.length > 0) {
              setAirports(result.parsed)
              setAirportCoordsMap(result.coords)
            }
          })
          .catch(() => {
            // network/CORS error — keep fallback
          })
      })
      .catch(() => {
        // local fetch failed — try remote sources as above
      })
  }, [])
  const [tripType, setTripType] = useState('roundtrip') // roundtrip, oneway, multicity
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    travelers: 1,
    cabinClass: 'Economy',
  })
  const [flightOptions, setFlightOptions] = useState([])
  const [originQuery, setOriginQuery] = useState('')
  const [destQuery, setDestQuery] = useState('')
  const [isLoadingPrice, setIsLoadingPrice] = useState(false)
  const [datePrices, setDatePrices] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  
  // Filters
  const [filters, setFilters] = useState({
    stops: [], // ['nonstop', '1stop', '2plus']
    airlines: [],
    cabinClass: [],
    baggage: [],
  })
  const [sortBy, setSortBy] = useState('recommended') // recommended, price, duration
  const [selectedFlights, setSelectedFlights] = useState([]) // Array of flight IDs for comparison

  // Convert 24-hour time to 12-hour format with AM/PM (no seconds)
  const formatTo12Hour = (hour24, minute) => {
    const hour = hour24 % 12 || 12
    const ampm = hour24 >= 12 ? 'pm' : 'am'
    // Ensure minutes are always 2 digits, no seconds
    return `${hour}:${minute.toString().padStart(2, '0')}${ampm}`
  }

  // Generate random time in 12-hour format
  const generateTime = (hourRange = [6, 22]) => {
    const hour24 = Math.floor(Math.random() * (hourRange[1] - hourRange[0] + 1)) + hourRange[0]
    const minute = Math.floor(Math.random() * 4) * 15
    return formatTo12Hour(hour24, minute)
  }

  // Calculate arrival time based on departure time and flight duration (no seconds)
  const calculateArrivalTime = (departureTime, durationHours) => {
    // Parse 12-hour format (e.g., "10:30am" or "2:45pm") - no seconds
    const match = departureTime.match(/(\d+):(\d+)(am|pm)/i)
    if (!match) return departureTime
    
    let hours = parseInt(match[1])
    const minutes = parseInt(match[2])
    const ampm = match[3].toLowerCase()
    
    // Convert to 24-hour format
    if (ampm === 'pm' && hours !== 12) hours += 12
    if (ampm === 'am' && hours === 12) hours = 0
    
    const totalMinutes = hours * 60 + minutes + Math.round(durationHours * 60)
    const arrivalHours24 = Math.floor(totalMinutes / 60) % 24
    const arrivalMinutes = totalMinutes % 60
    
    // Return formatted time without seconds
    return formatTo12Hour(arrivalHours24, arrivalMinutes)
  }

  // Generate date prices for calendar
  const generateDatePrices = (baseDate, basePrice) => {
    const prices = []
    const startDate = new Date(baseDate || new Date())
    
    for (let i = -3; i <= 7; i++) {
      const date = new Date(startDate)
      date.setDate(date.getDate() + i)
      
      let priceMultiplier = 1.0
      const dayOfWeek = date.getDay()
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
      if (isWeekend) priceMultiplier = 1.15
      
      const month = date.getMonth()
      const day = date.getDate()
      if ((month === 11 && day >= 20) || (month === 0 && day <= 5)) {
        priceMultiplier *= 1.2
      }
      
      prices.push({
        date: date.toISOString().split('T')[0],
        displayDate: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        price: Math.round(basePrice * priceMultiplier * (0.85 + Math.random() * 0.3)),
      })
    }
    
    return prices
  }

  // Simulate flight price lookup
  const estimateFlightPrice = (overrideBasePrice = null) => {
    if (!formData.origin || !formData.destination) return

    setIsLoadingPrice(true)
    
    setTimeout(() => {
      const routePrices = {
        'JFK-LAX': 450, 'LAX-JFK': 450,
        'JFK-SFO': 480, 'SFO-JFK': 480,
        'JFK-MIA': 280, 'MIA-JFK': 280,
        'JFK-ORD': 250, 'ORD-JFK': 250,
        'LAX-ORD': 350, 'ORD-LAX': 350,
        'SFO-ORD': 380, 'ORD-SFO': 380,
        'ATL-LAX': 400, 'LAX-ATL': 400,
        'DFW-LAX': 300, 'LAX-DFW': 300,
        'DEN-LAX': 250, 'LAX-DEN': 250,
        'AUS-LAX': 300, 'LAX-AUS': 300,
        'AUS-ONT': 163, 'ONT-AUS': 163,
      }
      
      const routeKey = `${formData.origin}-${formData.destination}`
      let basePrice = overrideBasePrice || routePrices[routeKey] || Math.floor(Math.random() * 400) + 200
      
      // Generate date prices
      const dates = generateDatePrices(formData.departureDate, basePrice)
      setDatePrices(dates)
      if (dates.length > 0 && !selectedDate) {
        setSelectedDate(dates[3]?.date || dates[0].date)
      }
      
      // Generate flight options with stops, cabin class, baggage
      let options = []
      const numFlights = 15 + Math.floor(Math.random() * 10) // 15-25 flights
      
      for (let i = 0; i < numFlights; i++) {
        const airline = AIRLINES[Math.floor(Math.random() * AIRLINES.length)]
        const stops = Math.random() < 0.4 ? 0 : (Math.random() < 0.8 ? 1 : 2) // 40% nonstop, 40% 1 stop, 20% 2+
        const cabinClass = CABIN_CLASSES[Math.floor(Math.random() * CABIN_CLASSES.length)]
        const baggage = BAGGAGE_OPTIONS[Math.floor(Math.random() * BAGGAGE_OPTIONS.length)]
        
        const departureTime = generateTime()

        // Determine flight duration: prefer known route durations, else use distance-based estimate
        const routeKey = `${formData.origin}-${formData.destination}`
        let flightDuration = ROUTE_DURATIONS[routeKey] || ROUTE_DURATIONS[`${formData.destination}-${formData.origin}`]

        if (!flightDuration) {
          const originCoords = airportCoordsMap[formData.origin]
          const destCoords = airportCoordsMap[formData.destination]
          if (originCoords && destCoords) {
            const distKm = haversineDistance(originCoords, destCoords)
            const avgSpeedKmh = 850 // average cruise speed
            flightDuration = distKm / avgSpeedKmh
          } else {
            // fallback to previous heuristic when coords are unavailable
            flightDuration = stops === 0 ? 2 + Math.random() * 4 : stops === 1 ? 4 + Math.random() * 4 : 6 + Math.random() * 4
          }

          // Add layover penalty for stops
          if (stops > 0) {
            flightDuration += stops * (0.75 + Math.random() * 1.5)
          }

          // Add small randomness and ensure minimum
          flightDuration = Math.max(0.5, flightDuration * (0.9 + Math.random() * 0.2))
        }

        const arrivalTime = calculateArrivalTime(departureTime, flightDuration)
        
        // Price variation
        let priceMultiplier = 1.0
        if (cabinClass === 'Premium economy') priceMultiplier = 1.5
        if (cabinClass === 'First class') priceMultiplier = 2.5
        if (stops === 0) priceMultiplier *= 1.1 // Nonstop premium
        if (baggage.includes('checked')) priceMultiplier *= 1.05
        
        // Parse hour from 12-hour format for price calculation
        const timeMatch = departureTime.match(/(\d+):(\d+)(am|pm)/i)
        if (timeMatch) {
          let hour24 = parseInt(timeMatch[1])
          const ampm = timeMatch[3].toLowerCase()
          if (ampm === 'pm' && hour24 !== 12) hour24 += 12
          if (ampm === 'am' && hour24 === 12) hour24 = 0
          
          if (hour24 >= 6 && hour24 <= 9) priceMultiplier *= 1.1
          if (hour24 >= 17 && hour24 <= 20) priceMultiplier *= 1.08
        }
        
        const price = Math.round(basePrice * priceMultiplier * (0.9 + Math.random() * 0.2))
        
        // Layover info
        let layoverInfo = null
        if (stops > 0) {
          const layoverAirports = ['DEN', 'ORD', 'DFW', 'ATL', 'LAX', 'JFK']
          const layoverAirport = layoverAirports[Math.floor(Math.random() * layoverAirports.length)]
          const layoverDuration = Math.floor(Math.random() * 3) + 1 // 1-3 hours
          layoverInfo = {
            airport: layoverAirport,
            duration: `${layoverDuration}h ${Math.floor(Math.random() * 60)}m`,
          }
        }
        
        options.push({
          id: Date.now() + i,
          // generate a pseudo flight number using airline short code + 3 digits
          flightNumber: `${airline.split(' ')[0].slice(0,3).toUpperCase().replace(/[^A-Z]/g, '')}${Math.floor(100 + Math.random() * 900)}`,
          airline,
          departureTime,
          arrivalTime,
          duration: `${Math.floor(flightDuration)}h ${Math.floor((flightDuration % 1) * 60)}m`,
          stops,
          layoverInfo,
          cabinClass,
          baggage,
          price,
          origin: formData.origin,
          destination: formData.destination,
          pointsBreakdown: creditCards.length > 0 ? creditCards.map(card => ({
            cardName: card.name,
            pointsNeeded: Math.ceil(price / card.pointsValue),
            pointsAvailable: card.points,
            canAfford: Math.ceil(price / card.pointsValue) <= card.points,
            canBookOnPortal: card.portalAirlines && card.portalAirlines.length > 0
              ? card.portalAirlines.includes(airline)
              : true,
          })) : [],
        })
      }
      
      // If user has credit cards, remove flight options that cannot be booked on any card portal
      if (creditCards.length > 0) {
        options = options.filter(opt => {
          return opt.pointsBreakdown && opt.pointsBreakdown.some(pb => pb.canBookOnPortal)
        })
      }

      // Sort by price initially
      options.sort((a, b) => a.price - b.price)
      
      setFlightOptions(options)
      setSelectedFlights([]) // Clear selections when new search is performed
      setIsLoadingPrice(false)
    }, 1000)
  }

  // Filter and sort flights
  const filteredAndSortedFlights = useMemo(() => {
    let filtered = [...flightOptions]
    
    // Filter by stops
    if (filters.stops.length > 0) {
      filtered = filtered.filter(flight => {
        if (filters.stops.includes('nonstop') && flight.stops === 0) return true
        if (filters.stops.includes('1stop') && flight.stops === 1) return true
        if (filters.stops.includes('2plus') && flight.stops >= 2) return true
        return false
      })
    }
    
    // Filter by airlines
    if (filters.airlines.length > 0) {
      filtered = filtered.filter(flight => filters.airlines.includes(flight.airline))
    }
    
    // Filter by cabin class
    if (filters.cabinClass.length > 0) {
      filtered = filtered.filter(flight => filters.cabinClass.includes(flight.cabinClass))
    }
    
    // Filter by baggage
    if (filters.baggage.length > 0) {
      filtered = filtered.filter(flight => {
        return filters.baggage.some(bag => {
          if (bag === 'carryon' && flight.baggage === 'Carry-on included') return true
          if (bag === '1bag' && flight.baggage === '1 checked bag') return true
          if (bag === '2bags' && flight.baggage === '2 checked bags') return true
          if (bag === 'nobag' && flight.baggage === 'No baggage') return true
          return false
        })
      })
    }
    
    // Sort
    if (sortBy === 'price') {
      filtered.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'duration') {
      filtered.sort((a, b) => {
        const aDuration = parseFloat(a.duration.replace('h', '.').replace('m', ''))
        const bDuration = parseFloat(b.duration.replace('h', '.').replace('m', ''))
        return aDuration - bDuration
      })
    }
    
    return filtered
  }, [flightOptions, filters, sortBy])

  // Calculate filter stats
  const filterStats = useMemo(() => {
    const stats = {
      stops: { nonstop: 0, '1stop': 0, '2plus': 0 },
      airlines: {},
      cabinClass: { 'Economy': 0, 'Premium economy': 0, 'First class': 0 },
    }
    
    flightOptions.forEach(flight => {
      // Stops
      if (flight.stops === 0) stats.stops.nonstop++
      else if (flight.stops === 1) stats.stops['1stop']++
      else stats.stops['2plus']++
      
      // Airlines
      if (!stats.airlines[flight.airline]) {
        stats.airlines[flight.airline] = { count: 0, minPrice: Infinity }
      }
      stats.airlines[flight.airline].count++
      if (flight.price < stats.airlines[flight.airline].minPrice) {
        stats.airlines[flight.airline].minPrice = flight.price
      }
      
      // Cabin class
      stats.cabinClass[flight.cabinClass]++
    })
    
    return stats
  }, [flightOptions])

  const handleAddFlight = (flightOption) => {
    const newFlight = {
      id: Date.now(),
      ...flightOption,
      departureDate: selectedDate || formData.departureDate,
      returnDate: formData.returnDate || '',
    }
    setFlights([...flights, newFlight])
  }

  const toggleFlightSelection = (flightId) => {
    setSelectedFlights(prev => 
      prev.includes(flightId)
        ? prev.filter(id => id !== flightId)
        : [...prev, flightId]
    )
  }

  const handleCompareSelected = () => {
    const flightsToAdd = filteredAndSortedFlights
      .filter(flight => selectedFlights.includes(flight.id))
      .map(flight => ({
        id: Date.now() + Math.random(),
        ...flight,
        departureDate: selectedDate || formData.departureDate,
        returnDate: formData.returnDate || '',
      }))
    
    setFlights([...flights, ...flightsToAdd])
    setSelectedFlights([])
    if (typeof setActiveTab === 'function') setActiveTab('compare')
  }

  const toggleSelectAll = () => {
    if (selectedFlights.length === filteredAndSortedFlights.length) {
      setSelectedFlights([])
    } else {
      setSelectedFlights(filteredAndSortedFlights.map(f => f.id))
    }
  }

  const handleDelete = (id) => {
    setFlights(flights.filter(flight => flight.id !== id))
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const toggleFilter = (category, value) => {
    setFilters(prev => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter(v => v !== value)
        : [...prev[category], value],
    }))
  }

  const swapAirports = () => {
    const o = airports.find(a => a.code === formData.origin)
    const d = airports.find(a => a.code === formData.destination)
    setFormData(prev => ({
      ...prev,
      origin: d ? d.code : prev.destination,
      destination: o ? o.code : prev.origin,
    }))
    setOriginQuery(d ? d.name : '')
    setDestQuery(o ? o.name : '')
  }

  // keep query inputs synced when codes change (e.g., swap)
  useEffect(() => {
    const o = airports.find(a => a.code === formData.origin)
    setOriginQuery(o ? o.name : '')
  }, [formData.origin, airports])

  useEffect(() => {
    const d = airports.find(a => a.code === formData.destination)
    setDestQuery(d ? d.name : '')
  }, [formData.destination, airports])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Bar */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          {/* Trip Type Tabs */}
          <div className="flex gap-1 mb-4">
            <button
              onClick={() => setTripType('roundtrip')}
              className={`px-4 py-2 rounded-t-lg font-medium ${
                tripType === 'roundtrip'
                  ? 'bg-white text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Roundtrip
            </button>
            <button
              onClick={() => setTripType('oneway')}
              className={`px-4 py-2 rounded-t-lg font-medium ${
                tripType === 'oneway'
                  ? 'bg-white text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              One-way
            </button>
            <button
              onClick={() => setTripType('multicity')}
              className={`px-4 py-2 rounded-t-lg font-medium ${
                tripType === 'multicity'
                  ? 'bg-white text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Multi-city
            </button>
          </div>

          {/* Search Form */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex flex-col lg:flex-row gap-4 items-end">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="relative">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Leaving from</label>
                  <input
                    type="text"
                    value={originQuery}
                    onChange={(e) => {
                      setOriginQuery(e.target.value)
                      setFormData(prev => ({ ...prev, origin: '' }))
                    }}
                    placeholder="Type city or airport"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-sm"
                  />
                  {originQuery && !formData.origin && (
                    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded shadow max-h-52 overflow-y-auto">
                      {airports.filter(a => (a.name + ' ' + a.code).toLowerCase().includes(originQuery.toLowerCase())).slice(0, 10).map(airport => (
                        <button
                          key={airport.code}
                          onClick={() => {
                            setFormData(prev => ({ ...prev, origin: airport.code }))
                            setOriginQuery(airport.name)
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                        >
                          {airport.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="relative">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Going to</label>
                  <input
                    type="text"
                    value={destQuery}
                    onChange={(e) => {
                      setDestQuery(e.target.value)
                      setFormData(prev => ({ ...prev, destination: '' }))
                    }}
                    placeholder="Type city or airport"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-sm"
                  />
                  {destQuery && !formData.destination && (
                    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded shadow max-h-52 overflow-y-auto">
                      {airports.filter(a => (a.name + ' ' + a.code).toLowerCase().includes(destQuery.toLowerCase())).slice(0, 10).map(airport => (
                        <button
                          key={airport.code}
                          onClick={() => {
                            setFormData(prev => ({ ...prev, destination: airport.code }))
                            setDestQuery(airport.name)
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                        >
                          {airport.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className={tripType === 'roundtrip' ? 'lg:col-span-2' : ''}>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Dates</label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={formData.departureDate}
                      onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm min-w-[140px]"
                    />
                    {tripType === 'roundtrip' && (
                      <input
                        type="date"
                        value={formData.returnDate}
                        onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm min-w-[140px]"
                      />
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Travelers</label>
                  <select
                    value={formData.travelers}
                    onChange={(e) => setFormData({ ...formData, travelers: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'traveler' : 'travelers'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Cabin class</label>
                  <select
                    value={formData.cabinClass}
                    onChange={(e) => setFormData({ ...formData, cabinClass: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-sm"
                  >
                    {CABIN_CLASSES.map(cls => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={swapAirports}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  title="Swap airports"
                >
                  <ArrowLeftRight className="w-5 h-5 text-gray-600" />
                </button>
                <button
                  onClick={estimateFlightPrice}
                  disabled={!formData.origin || !formData.destination || isLoadingPrice}
                  className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                >
                  {isLoadingPrice ? (
                    <>
                      <Loader className="w-5 h-5 inline animate-spin mr-2" />
                      Searching...
                    </>
                  ) : (
                    'Search'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {flightOptions.length > 0 && (
        <div className="max-w-[1600px] mx-auto px-6 py-6">
          <div className="flex gap-6">
            {/* Filters Sidebar */}
            <div className="w-64 flex-shrink-0">
              <div className="bg-white rounded-lg border border-gray-200 p-4 sticky top-24">
                <h3 className="font-semibold text-gray-800 mb-4">Filter by</h3>
                
                {/* Stops Filter */}
                <div className="mb-6">
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Stops</h4>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.stops.includes('nonstop')}
                          onChange={() => toggleFilter('stops', 'nonstop')}
                          className="mr-2"
                        />
                        <span className="text-sm">Nonstop</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        ({filterStats.stops.nonstop}) {filterStats.stops.nonstop > 0 && formatCurrency(Math.min(...flightOptions.filter(f => f.stops === 0).map(f => f.price)))}
                      </span>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.stops.includes('1stop')}
                          onChange={() => toggleFilter('stops', '1stop')}
                          className="mr-2"
                        />
                        <span className="text-sm">1 Stop</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        ({filterStats.stops['1stop']}) {filterStats.stops['1stop'] > 0 && formatCurrency(Math.min(...flightOptions.filter(f => f.stops === 1).map(f => f.price)))}
                      </span>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={filters.stops.includes('2plus')}
                          onChange={() => toggleFilter('stops', '2plus')}
                          className="mr-2"
                        />
                        <span className="text-sm">2+ Stops</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        ({filterStats.stops['2plus']}) {filterStats.stops['2plus'] > 0 && formatCurrency(Math.min(...flightOptions.filter(f => f.stops >= 2).map(f => f.price)))}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Airlines Filter */}
                <div className="mb-6">
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Airlines</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {Object.entries(filterStats.airlines)
                      .sort((a, b) => b[1].count - a[1].count)
                      .map(([airline, stats]) => (
                        <label key={airline} className="flex items-center justify-between cursor-pointer">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={filters.airlines.includes(airline)}
                              onChange={() => toggleFilter('airlines', airline)}
                              className="mr-2"
                            />
                            <span className="text-sm">{airline}</span>
                          </div>
                          <span className="text-xs text-gray-500">
                            ({stats.count}) {formatCurrency(stats.minPrice)}
                          </span>
                        </label>
                      ))}
                  </div>
                </div>

                {/* Preferred Class Filter */}
                <div className="mb-6">
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Preferred class</h4>
                  <div className="space-y-2">
                    {CABIN_CLASSES.map(cls => {
                      const count = filterStats.cabinClass[cls] || 0
                      const minPrice = count > 0 
                        ? Math.min(...flightOptions.filter(f => f.cabinClass === cls).map(f => f.price))
                        : 0
                      return (
                        <label key={cls} className="flex items-center justify-between cursor-pointer">
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              checked={filters.cabinClass.includes(cls)}
                              onChange={() => toggleFilter('cabinClass', cls)}
                              className="mr-2"
                            />
                            <span className="text-sm">{cls}</span>
                          </div>
                          <span className="text-xs text-gray-500">
                            ({count}) {count > 0 && formatCurrency(minPrice)}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                {/* Baggage Filter */}
                <div>
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Baggage</h4>
                  <div className="space-y-2">
                    {[
                      { value: 'carryon', label: 'Carry-on included' },
                      { value: '1bag', label: '1 checked bag' },
                      { value: '2bags', label: '2 checked bags' },
                      { value: 'nobag', label: 'No baggage' },
                    ].map(option => (
                      <label key={option.value} className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.baggage.includes(option.value)}
                          onChange={() => toggleFilter('baggage', option.value)}
                          className="mr-2"
                        />
                        <span className="text-sm">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Results Area */}
            <div className="flex-1">
              {/* Date Price Calendar */}
              {datePrices.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {datePrices.map((datePrice, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedDate(datePrice.date)
                          setFormData(prev => ({ ...prev, departureDate: datePrice.date }))
                          estimateFlightPrice(datePrice.price)
                        }}
                        className={`flex-shrink-0 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                          selectedDate === datePrice.date
                            ? 'border-primary-600 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-xs text-gray-500">{datePrice.displayDate.split(',')[0]}</div>
                        <div className="text-xs text-gray-500">{datePrice.displayDate.split(',')[1]}</div>
                        <div className="mt-1 font-semibold">{formatCurrency(datePrice.price)}</div>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Prices may change based on availability and are not final until you complete your purchase.
                  </p>
                </div>
              )}

              {/* Results Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-gray-800">
                      Recommended departing flights
                    </h2>
                    <Info className="w-4 h-4 text-gray-400" />
                  </div>
                  {filteredAndSortedFlights.length > 0 && (
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedFlights.length === filteredAndSortedFlights.length && filteredAndSortedFlights.length > 0}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-600">
                        Select all ({selectedFlights.length} selected)
                      </span>
                    </div>
                  )}
                  {selectedFlights.length > 0 && (
                    <button
                      onClick={handleCompareSelected}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      Compare {selectedFlights.length} Selected
                    </button>
                  )}
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-sm"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price">Price (Lowest)</option>
                  <option value="duration">Duration (Shortest)</option>
                </select>
              </div>

              {/* Flight Results */}
              <div className="space-y-3">
                {filteredAndSortedFlights.map((flight) => (
                  <div
                    key={flight.id}
                    className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow ${
                      selectedFlights.includes(flight.id)
                        ? 'border-primary-500 border-2 bg-primary-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <input
                          type="checkbox"
                          checked={selectedFlights.includes(flight.id)}
                          onChange={() => toggleFlightSelection(flight.id)}
                          className="mt-1 w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500 cursor-pointer"
                        />
                        <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <div className="font-semibold text-gray-800">{flight.airline}</div>
                          <div className="flex flex-col">
                            <div className="text-2xl font-bold text-primary-600">
                              {formatCurrency(flight.price)}
                            </div>
                            {flight.pointsBreakdown.length > 0 && (
                              <div className="text-sm text-gray-600 mt-1">
                                or {Math.min(...flight.pointsBreakdown.map(p => p.pointsNeeded)).toLocaleString()} points
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">Roundtrip per traveler</div>
                        </div>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{flight.departureTime}</span>
                            <span className="text-gray-400">→</span>
                            <span className="font-semibold">{flight.arrivalTime}</span>
                          </div>
                          <div className="text-gray-600">
                            {flight.origin} - {flight.destination}
                          </div>
                          <div className="text-gray-600">{flight.duration}</div>
                          {flight.stops === 0 ? (
                            <span className="text-green-600 font-medium">Nonstop</span>
                          ) : (
                            <span className="text-gray-600">
                              {flight.stops} {flight.stops === 1 ? 'stop' : 'stops'}
                              {flight.layoverInfo && ` (${flight.layoverInfo.duration} in ${flight.layoverInfo.airport})`}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex gap-4 text-xs text-gray-500">
                          <span>{flight.cabinClass}</span>
                          <span>{flight.baggage}</span>
                        </div>
                        {flight.pointsBreakdown.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <div className="text-xs font-semibold text-gray-600 mb-1">Points needed:</div>
                            <div className="flex flex-wrap gap-2">
                              {flight.pointsBreakdown.slice(0, 3).map((breakdown, idx) => (
                                <span
                                  key={idx}
                                  className={`text-xs px-2 py-1 rounded ${
                                    breakdown.canBookOnPortal
                                      ? (breakdown.canAfford ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800')
                                      : 'bg-red-100 text-red-800'
                                  }`}
                                  title={breakdown.canBookOnPortal ? '' : 'This airline is not available in the card portal'}
                                >
                                  {breakdown.cardName}: {breakdown.pointsNeeded.toLocaleString()}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <button
                          onClick={() => handleAddFlight(flight)}
                          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                        >
                          Add to Comparison
                        </button>
                        <button className="text-primary-600 text-xs hover:underline">
                          Flight details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredAndSortedFlights.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <p>No flights match your filters. Try adjusting your search criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Saved Flights */}
      {flights.length > 0 && (
        <div className="max-w-[1600px] mx-auto px-6 py-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Saved Flights</h3>
          <div className="space-y-3">
            {flights.map((flight) => (
              <div
                key={flight.id}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <div className="text-xl font-bold text-gray-800">
                        {flight.origin} → {flight.destination}
                      </div>
                      <div className="flex flex-col">
                        <div className="text-lg font-semibold text-primary-600">
                          {formatCurrency(flight.price)}
                        </div>
                        {creditCards.length > 0 && (
                          <div className="text-sm text-gray-600">
                            or {Math.min(...creditCards.map(card => Math.ceil(flight.price / card.pointsValue))).toLocaleString()} points
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                                {flight.airline} • {flight.flightNumber ? `${flight.flightNumber} • ` : ''}{flight.departureTime} → {flight.arrivalTime} • {flight.duration}
                      {flight.stops > 0 && ` • ${flight.stops} ${flight.stops === 1 ? 'stop' : 'stops'}`}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(flight.id)}
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {flightOptions.length === 0 && !isLoadingPrice && (
        <div className="max-w-[1600px] mx-auto px-6 py-12 text-center text-gray-500">
          <Search className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-lg">Search for flights to get started</p>
        </div>
      )}
    </div>
  )
}
