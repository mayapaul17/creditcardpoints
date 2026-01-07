import { useState } from 'react'
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react'

const POINTS_PROGRAMS = {
  chase: { name: 'Chase Ultimate Rewards', value: 0.015, transferPartners: true },
  amex: { name: 'American Express Membership Rewards', value: 0.014, transferPartners: true },
  capitalone: { name: 'Capital One Miles', value: 0.014, transferPartners: true },
  citi: { name: 'Citi ThankYou Points', value: 0.012, transferPartners: true },
  discover: { name: 'Discover Miles', value: 0.01, transferPartners: false },
  bankofamerica: { name: 'Bank of America Travel Rewards', value: 0.01, transferPartners: false },
  wells: { name: 'Wells Fargo Rewards', value: 0.01, transferPartners: false },
  custom: { name: 'Custom', value: 0.01, transferPartners: false },
}

// Representative mapping of which airlines are available via each program's travel portal.
// These lists are approximate and can be refined later with authoritative data.
const PORTAL_SUPPORTED_AIRLINES = {
  chase: [
    'United Airlines',
    'Delta Air Lines',
    'American Airlines',
    'JetBlue Airways',
    'British Airways',
    'Lufthansa',
    'Air France',
  ],
  amex: [
    'Delta Air Lines',
    'American Airlines',
    'British Airways',
    'Air France',
    'Emirates',
    'Qatar Airways',
  ],
  capitalone: [
    'Air Canada',
    'British Airways',
    'Lufthansa',
    'Air France',
    'Avianca',
  ],
  citi: [
    'American Airlines',
    'British Airways',
    'Qantas',
    'Air France',
  ],
  discover: [
    'Spirit Airlines',
    'Frontier Airlines',
  ],
  bankofamerica: [
    'Alaska Airlines',
    'British Airways',
  ],
  wells: [
    'British Airways',
    'Air France',
  ],
}

// Representative mapping of program -> travel portal URL. These are approximate links
// and can be updated with authoritative URLs later.
const PORTAL_URLS = {
  chase: 'https://www.chase.com/travel',
  amex: 'https://www.amextravel.com',
  capitalone: 'https://travel.capitalone.com',
  citi: 'https://www.citi.com/thankyou-travel',
  discover: 'https://www.discover.com/travel',
  bankofamerica: 'https://www.bankofamerica.com/credit-cards/products/travel-rewards/',
  wells: 'https://www.wellsfargo.com/rewards/travel/',
}

export default function CreditCardManager({ creditCards, setCreditCards, setActiveTab }) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  
  const handleProgramChange = (program) => {
    setFormData(prev => ({ ...prev, program }))
  }
  const [formData, setFormData] = useState({
    name: '',
    program: 'chase',
    points: '',
    customValue: '',
    customName: '',
  })

  const handleAdd = () => {
    if (!formData.name || !formData.points) return

    const program = POINTS_PROGRAMS[formData.program]
    const pointsValue = formData.program === 'custom' 
      ? parseFloat(formData.customValue) || 0.01
      : program.value

    const newCard = {
      id: Date.now(),
      name: formData.name,
      program: formData.program,
      programName: formData.program === 'custom' ? formData.customName : program.name,
      points: parseInt(formData.points),
      pointsValue: pointsValue,
      transferPartners: program.transferPartners,
      travelPortalUrl: PORTAL_URLS[formData.program] || '',
      portalAirlines: PORTAL_SUPPORTED_AIRLINES[formData.program] || [],
    }

    setCreditCards([...creditCards, newCard])
    setFormData({ name: '', program: 'chase', points: '', customValue: '', customName: '' })
    setIsAdding(false)
  }

  const handleEdit = (card) => {
    setEditingId(card.id)
    setFormData({
      name: card.name,
      program: card.program,
      points: card.points.toString(),
      customValue: card.pointsValue.toString(),
      customName: card.programName,
    })
  }

  const handleSave = () => {
    const program = POINTS_PROGRAMS[formData.program]
    const pointsValue = formData.program === 'custom'
      ? parseFloat(formData.customValue) || 0.01
      : program.value

    setCreditCards(creditCards.map(card =>
      card.id === editingId
        ? {
            ...card,
            name: formData.name,
            program: formData.program,
            programName: formData.program === 'custom' ? formData.customName : program.name,
            points: parseInt(formData.points),
            pointsValue: pointsValue,
            transferPartners: program.transferPartners,
            travelPortalUrl: PORTAL_URLS[formData.program] || '',
            portalAirlines: PORTAL_SUPPORTED_AIRLINES[formData.program] || [],
          }
        : card
    ))
    setEditingId(null)
    setFormData({ name: '', program: 'chase', points: '', customValue: '', customName: '' })
  }

  const handleDelete = (id) => {
    setCreditCards(creditCards.filter(card => card.id !== id))
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Credit Cards</h2>
        <div className="flex items-center gap-2">
          {!isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Card
            </button>
          )}

          {creditCards.length > 0 && (
            <button
              onClick={() => { if (typeof setActiveTab === 'function') setActiveTab('search') }}
              className="ml-2 bg-gray-100 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              I'm done adding cards
            </button>
          )}
        </div>
      </div>

      {isAdding && (
        <div className="bg-gray-50 rounded-lg p-6 mb-6 border-2 border-dashed border-primary-300">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Add New Credit Card</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Card Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Chase Sapphire Preferred"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Points Program
              </label>
              <select
                value={formData.program}
                onChange={(e) => handleProgramChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {Object.entries(POINTS_PROGRAMS).map(([key, program]) => (
                  <option key={key} value={key}>{program.name}</option>
                ))}
              </select>
            </div>
            {formData.program === 'custom' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custom Program Name
                  </label>
                  <input
                    type="text"
                    value={formData.customName}
                    onChange={(e) => setFormData({ ...formData, customName: e.target.value })}
                    placeholder="Enter program name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Points Value (per point)
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={formData.customValue}
                    onChange={(e) => setFormData({ ...formData, customValue: e.target.value })}
                    placeholder="0.01"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Points Balance
              </label>
              <input
                type="number"
                value={formData.points}
                onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                placeholder="50000"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Card
            </button>
            <button
              onClick={() => {
                setIsAdding(false)
                setFormData({ name: '', program: 'chase', points: '', customValue: '', customName: '' })
              }}
              className="flex items-center gap-2 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {creditCards.length === 0 && !isAdding ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No credit cards added yet.</p>
          <p className="text-sm mt-2">Click "Add Card" to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {creditCards.map((card) => (
            <div
              key={card.id}
              className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg p-6 border border-primary-200 shadow-md"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{card.name}</h3>
                  <p className="text-sm text-gray-600">{card.programName}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(card)}
                    className="text-primary-600 hover:text-primary-700"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(card.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Points Balance:</span>
                  <span className="font-semibold text-gray-800">
                    {card.points.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Points Value:</span>
                  <span className="font-semibold text-gray-800">
                    {formatCurrency(card.points * card.pointsValue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Per Point:</span>
                  <span className="font-semibold text-gray-800">
                    {formatCurrency(card.pointsValue)}
                  </span>
                </div>
                {card.transferPartners && (
                  <div className="mt-2">
                    <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                      Transfer Partners Available
                    </span>
                  </div>
                )}
                <div className="mt-3 text-sm text-gray-600">
                  <div>
                    <span className="font-semibold">Portal airlines:</span>{' '}
                    {card.portalAirlines && card.portalAirlines.length > 0 ? (
                      <span>{card.portalAirlines.join(', ')}</span>
                    ) : (
                      <span>All airlines supported</span>
                    )}
                  </div>
                  {card.travelPortalUrl && (
                    <div className="mt-2">
                      <a
                        href={card.travelPortalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-primary-600 text-sm hover:underline"
                      >
                        Open travel portal
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Edit Credit Card</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Card Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Points Program
                </label>
                <select
                  value={formData.program}
                  onChange={(e) => handleProgramChange(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {Object.entries(POINTS_PROGRAMS).map(([key, program]) => (
                    <option key={key} value={key}>{program.name}</option>
                  ))}
                </select>
              </div>
              {formData.program === 'custom' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Program Name
                    </label>
                    <input
                      type="text"
                      value={formData.customName}
                      onChange={(e) => setFormData({ ...formData, customName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Points Value (per point)
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={formData.customValue}
                      onChange={(e) => setFormData({ ...formData, customValue: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Points Balance
                </label>
                <input
                  type="number"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
              <button
                onClick={() => {
                  setEditingId(null)
                  setFormData({ name: '', program: 'chase', points: '', customValue: '', customName: '' })
                }}
                className="flex items-center gap-2 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
