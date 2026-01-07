import { useState } from 'react'
import CreditCardManager from './components/CreditCardManager'
import FlightSearch from './components/FlightSearch'
import FlightComparison from './components/FlightComparison'
import { CreditCard, Plane } from 'lucide-react'

function App() {
  const [creditCards, setCreditCards] = useState([])
  const [flights, setFlights] = useState([])
  const [activeTab, setActiveTab] = useState('cards')

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Plane className="w-10 h-10 text-white" />
            <h1 className="text-4xl font-bold text-white">
              Flight Price Comparison
            </h1>
          </div>
          <p className="text-white/90 text-lg">
            Compare flight prices using your credit card points
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-xl mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('cards')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'cards'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
            >
              <CreditCard className="w-5 h-5 inline mr-2" />
              My Credit Cards
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'search'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
            >
              <Plane className="w-5 h-5 inline mr-2" />
              Search Flights
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'compare'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-primary-600'
              }`}
            >
              Compare Prices
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'cards' && (
              <CreditCardManager
                creditCards={creditCards}
                setCreditCards={setCreditCards}
                setActiveTab={setActiveTab}
              />
            )}
            {activeTab === 'search' && (
              <FlightSearch
                flights={flights}
                setFlights={setFlights}
                creditCards={creditCards}
                setActiveTab={setActiveTab}
              />
            )}
            {activeTab === 'compare' && (
              <FlightComparison
                flights={flights}
                creditCards={creditCards}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
