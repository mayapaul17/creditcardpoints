import { useState } from 'react'
import { Trophy, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function FlightComparison({ flights, creditCards }) {
  const [selectedCardId, setSelectedCardId] = useState(null)
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value)
  }

  const formatDate = (iso) => {
    if (!iso) return ''
    try {
      const d = new Date(iso)
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    } catch (e) {
      return iso
    }
  }

  // Only include flights that are available on at least one card's travel portal
  const portalAvailableFlights = (flights || []).filter(flight => {
    return creditCards.some(card => {
      // If `portalAirlines` is missing or empty, treat it as "all airlines supported"
      if (!Array.isArray(card.portalAirlines) || card.portalAirlines.length === 0) return true
      return card.portalAirlines.includes(flight.airline)
    })
  })

  // Compute overall trip date range from the portal-available flights
  const getTripSummary = (items) => {
    if (!items || items.length === 0) return null
    const departures = items.map(f => f.departureDate).filter(Boolean).map(d => new Date(d))
    const returns = items.map(f => f.returnDate).filter(Boolean).map(d => new Date(d))

    const start = departures.length > 0 ? new Date(Math.min(...departures.map(d => d.getTime()))) : null
    let end = null
    if (returns.length > 0) {
      end = new Date(Math.max(...returns.map(d => d.getTime())))
    } else if (departures.length > 0) {
      end = new Date(Math.max(...departures.map(d => d.getTime())))
    }

    return { start, end }
  }

  const tripSummary = getTripSummary(portalAvailableFlights)

  const calculateBestOption = (flight) => {
    if (creditCards.length === 0) return null

    const options = creditCards.map(card => {
      const pointsNeeded = Math.ceil(flight.price / card.pointsValue)
      const pointsAvailable = card.points
      const canAfford = pointsNeeded <= pointsAvailable
      const pointsRemaining = canAfford ? pointsAvailable - pointsNeeded : 0
      const cashNeeded = canAfford ? 0 : flight.price - (pointsAvailable * card.pointsValue)
      const totalValue = canAfford 
        ? pointsNeeded * card.pointsValue 
        : pointsAvailable * card.pointsValue

      const canBookOnPortal = card.portalAirlines && card.portalAirlines.length > 0
        ? card.portalAirlines.includes(flight.airline)
        : true

      return {
        card,
        pointsNeeded,
        pointsAvailable,
        canAfford,
        pointsRemaining,
        cashNeeded,
        totalValue,
        canBookOnPortal,
        savings: flight.price - totalValue,
        efficiency: canAfford ? (flight.price / pointsNeeded) : 0,
      }
    })

    // Sort by: can afford first, then by best value (highest savings)
    options.sort((a, b) => {
      if (a.canAfford && !b.canAfford) return -1
      if (!a.canAfford && b.canAfford) return 1
      if (a.canAfford && b.canAfford) {
        // Both can afford - sort by efficiency (points value per dollar)
        return b.efficiency - a.efficiency
      }
      // Neither can afford - sort by how much they can cover
      return b.totalValue - a.totalValue
    })

    return {
      flight,
      options,
      bestOption: options[0],
    }
  }

  if (creditCards.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          No Credit Cards Added
        </h3>
        <p className="text-gray-600">
          Add your credit cards in the "My Credit Cards" tab to see comparisons.
        </p>
      </div>
    )
  }

  if (flights.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-blue-500" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          No Flights Added
        </h3>
        <p className="text-gray-600">
          Add flights in the "Search Flights" tab to see price comparisons.
        </p>
      </div>
    )
  }

  if (portalAvailableFlights.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">No Flights Available In Your Portals</h3>
        <p className="text-gray-600">None of the added flights are bookable through your saved cards' travel portals. Try adding different flights or updating your cards.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Points Comparison</h2>
        <p className="text-gray-600">
          See how many points you'll need with each credit card for your flights
        </p>
        {tripSummary && tripSummary.start && (
          <div className="mt-3 text-sm text-gray-700">
            <span className="font-medium">Trip summary:</span>{' '}
            <span>
              {formatDate(tripSummary.start.toISOString())}
              {tripSummary.end ? ` — ${formatDate(tripSummary.end.toISOString())}` : ''}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {portalAvailableFlights.map((flight) => {
          const comparison = calculateBestOption(flight)
          if (!comparison) return null

          return (
            <div
              key={flight.id}
              className="bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden"
            >
              {/* Flight Header */}
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-3xl font-bold mb-1">
                      {flight.origin} → {flight.destination}
                    </div>
                    <div className="text-primary-100 text-sm">
                      {flight.airline}{flight.flightNumber ? ` • ${flight.flightNumber}` : ''}
                      {flight.departureTime && flight.arrivalTime && (
                        <> • {flight.departureTime} → {flight.arrivalTime} ({flight.duration})</>
                      )}
                      {flight.departureDate && (
                        <div className="mt-1">
                          <span className="font-medium">Trip dates:</span>{' '}
                          <span>{formatDate(flight.departureDate)}{flight.returnDate ? ` — ${formatDate(flight.returnDate)}` : ''}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-primary-100">Estimated Price</div>
                    <div className="text-2xl font-bold">{formatCurrency(flight.price)}</div>
                  </div>
                </div>
              </div>

              {/* Best Option Highlight */}
              {comparison.bestOption && (
                <div className={`p-4 border-l-4 ${
                  comparison.bestOption.canAfford
                    ? 'bg-green-50 border-green-500'
                    : 'bg-yellow-50 border-yellow-500'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className={`w-5 h-5 ${
                      comparison.bestOption.canAfford ? 'text-green-600' : 'text-yellow-600'
                    }`} />
                    <span className={`font-semibold ${
                      comparison.bestOption.canAfford ? 'text-green-800' : 'text-yellow-800'
                    }`}>
                      Best Option: {comparison.bestOption.card.name}
                    </span>
                  </div>
                  <div className="text-sm text-gray-700">
                    {comparison.bestOption.canAfford ? (
                      <span>
                        You can afford this flight! Use <span className="font-bold text-green-700">{comparison.bestOption.pointsNeeded.toLocaleString()} points</span>
                        {' '}and have {comparison.bestOption.pointsRemaining.toLocaleString()} points remaining.
                      </span>
                    ) : (
                      <span>
                        You'll need <span className="font-bold">{comparison.bestOption.pointsNeeded.toLocaleString()} points</span> but only have{' '}
                        <span className="font-semibold">{comparison.bestOption.pointsAvailable.toLocaleString()} points</span>. 
                        Use all {comparison.bestOption.pointsAvailable.toLocaleString()} points and pay{' '}
                        <span className="font-semibold text-red-600">{formatCurrency(comparison.bestOption.cashNeeded)}</span> cash.
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* All Options */}
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">All Card Options</h3>
                <div className="space-y-3">
                      {comparison.options.map((option, index) => (
                    <div
                      key={option.card.id}
                      onClick={() => setSelectedCardId(option.card.id)}
                      role="button"
                      className={`border rounded-lg p-4 cursor-pointer ${
                        index === 0
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 bg-white'
                      } ${selectedCardId === option.card.id ? 'ring-2 ring-primary-300' : ''}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-semibold text-gray-800">{option.card.name}</div>
                          <div className="text-sm text-gray-600">{option.card.programName}</div>
                        </div>
                        <div className="text-right">
                          {option.canAfford ? (
                            <div className="flex items-center gap-1 text-green-600">
                              <CheckCircle2 className="w-4 h-4" />
                              <span className="text-sm font-semibold">Can Afford</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-yellow-600">
                              <AlertCircle className="w-4 h-4" />
                              <span className="text-sm font-semibold">Partial</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-gray-600">Points Needed</div>
                          <div className="font-bold text-lg text-primary-600">
                            {option.pointsNeeded.toLocaleString()}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {flight.flightNumber && `Flight: ${flight.flightNumber}`}
                        </div>
                        <div>
                          <div className="text-gray-600">Points Available</div>
                          <div className="font-semibold text-gray-800">
                            {option.pointsAvailable.toLocaleString()}
                          </div>
                        </div>
                        {option.cashNeeded > 0 && (
                          <div>
                            <div className="text-gray-600">Cash Needed</div>
                            <div className="font-semibold text-red-600">
                              {formatCurrency(option.cashNeeded)}
                            </div>
                          </div>
                        )}
                      </div>
                      {option.canAfford && option.pointsRemaining > 0 && (
                        <div className="mt-2 text-sm text-gray-600">
                          Points remaining: {option.pointsRemaining.toLocaleString()}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                          {selectedCardId === option.card.id ? 'Selected' : 'Click to select'}
                        </div>
                        <div className="flex items-center gap-3">
                          {option.canBookOnPortal ? (
                            <span className="text-green-700 text-sm font-semibold">Portal bookable</span>
                          ) : (
                            <span className="text-red-600 text-sm font-semibold">Not in portal</span>
                          )}
                          {option.canBookOnPortal && option.card.travelPortalUrl && (
                            <a
                              href={option.card.travelPortalUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-primary-600 text-sm hover:underline"
                            >
                              Open travel portal
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
