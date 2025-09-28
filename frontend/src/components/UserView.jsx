import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { Input } from './ui/input'
import { Select } from './ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { Bar, Pie } from 'react-chartjs-2'
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement
} from 'chart.js'

// Register Chart.js components
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement
)

const UserView = () => {
  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [batchData, setBatchData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [isDarkMode, setIsDarkMode] = useState(true) // Default to dark mode
  const [allBatchesData, setAllBatchesData] = useState({})
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' })

  useEffect(() => {
    fetchBatches()
  }, [])
  
  // Listen for dark mode changes
  useEffect(() => {
    const handleDarkModeChange = () => {
      setIsDarkMode(localStorage.getItem('darkMode') === 'true')
    }
    window.addEventListener('storage', handleDarkModeChange)
    return () => window.removeEventListener('storage', handleDarkModeChange)
  }, [])

  const fetchBatches = async () => {
    try {
      console.log('🔄 Fetching batches from /api/batch')
      const response = await fetch('/api/batch')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('✅ Batches fetched successfully:', data)
      setBatches(data)
      
      // Fetch data for all batches for comparison
      const batchesData = {}
      for (const batch of data) {
        try {
          const batchResponse = await fetch(`/api/batch/${batch._id}/data`)
          if (batchResponse.ok) {
            const batchData = await batchResponse.json()
            batchesData[batch._id] = { 
              name: batch.name, 
              data: batchData 
            }
          }
        } catch (err) {
          console.error(`Error fetching data for batch ${batch.name}:`, err)
        }
      }
      setAllBatchesData(batchesData)
    } catch (error) {
      console.error('❌ Error fetching batches:', error)
      setError(`Failed to fetch batches: ${error.message}`)
    }
  }

  const handleBatchSelect = async (batchId) => {
    if (!batchId) {
      setSelectedBatch(null)
      setBatchData([])
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/batch/${batchId}/data`)
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('No data available for this batch')
          setBatchData([])
        } else {
          throw new Error('Failed to fetch data')
        }
        return
      }

      const data = await response.json()
      const batch = batches.find(b => b._id === batchId)
      setSelectedBatch(batch)
      setBatchData(data)
    } catch (err) {
      setError(err.message)
      setBatchData([])
    } finally {
      setLoading(false)
    }
  }

  const getTableHeaders = () => {
    if (batchData.length === 0) return []
    return Object.keys(batchData[0])
  }

  // Sort function for table data
  const sortData = (data) => {
    if (!sortConfig.key) return data;
    
    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      // Handle numeric values
      if (!isNaN(parseFloat(aValue)) && !isNaN(parseFloat(bValue))) {
        return sortConfig.direction === 'ascending' 
          ? parseFloat(aValue) - parseFloat(bValue)
          : parseFloat(bValue) - parseFloat(aValue);
      }
      
      // Handle string values
      if (aValue < bValue) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });
  };
  
  // Handle column header click for sorting
  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  // Filter and sort data
  const filteredData = sortData(batchData.filter(row => {
    if (!searchTerm) return true
    return Object.values(row).some(value => 
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  }))
  
  // Prepare batch comparison chart data
  const prepareBatchComparisonData = () => {
    try {
      if (Object.keys(allBatchesData).length === 0) return null
      
      // Find common numeric fields across all batches
      const allHeaders = new Set()
      Object.values(allBatchesData).forEach(batch => {
        if (batch.data && batch.data.length > 0) {
          Object.keys(batch.data[0] || {}).forEach(header => allHeaders.add(header))
        }
      })
      
      const numericFields = Array.from(allHeaders).filter(header => {
        return Object.values(allBatchesData).some(batch => 
          batch.data && batch.data.some(row => row && !isNaN(parseFloat(row[header])))
        )
      })
      
      if (numericFields.length === 0) return null
      
      // Use the first numeric field for comparison
      const scoreField = numericFields[0]
      
      // Calculate average scores for each batch
      const labels = []
      const data = []
      const backgroundColors = isDarkMode 
        ? ['rgba(153, 102, 255, 0.6)', 'rgba(75, 192, 192, 0.6)', 'rgba(255, 99, 132, 0.6)', 'rgba(255, 159, 64, 0.6)', 'rgba(255, 205, 86, 0.6)']
        : ['rgba(153, 102, 255, 0.8)', 'rgba(75, 192, 192, 0.8)', 'rgba(255, 99, 132, 0.8)', 'rgba(255, 159, 64, 0.8)', 'rgba(255, 205, 86, 0.8)']
      const borderColors = isDarkMode
        ? ['rgba(153, 102, 255, 1)', 'rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)', 'rgba(255, 159, 64, 1)', 'rgba(255, 205, 86, 1)']
        : ['rgba(153, 102, 255, 1)', 'rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)', 'rgba(255, 159, 64, 1)', 'rgba(255, 205, 86, 1)']
      
      // Create array of batch data with scores for sorting
      const batchScores = []
      
      Object.values(allBatchesData).forEach((batch) => {
        if (!batch.data || batch.data.length === 0) return
        
        // Calculate total score for this batch
        const totalScore = batch.data.reduce((sum, row) => {
          return sum + (row && !isNaN(parseFloat(row[scoreField])) ? parseFloat(row[scoreField]) : 0)
        }, 0)
        
        batchScores.push({
          name: batch.name,
          score: totalScore
        })
      })
      
      // Sort batches by score in descending order
      batchScores.sort((a, b) => b.score - a.score)
      
      // Use sorted data for chart
      batchScores.forEach(batch => {
        labels.push(batch.name)
        data.push(batch.score)
      })
      
      return {
        labels,
        datasets: [
          {
            label: 'Batch Total Score',
            data,
            backgroundColor: backgroundColors.slice(0, labels.length),
            borderColor: borderColors.slice(0, labels.length),
            borderWidth: 1,
          },
        ],
      }
    } catch (error) {
      console.error("Error preparing batch comparison data:", error)
      return null
    }
  }
  
  // Prepare distribution chart data
  const prepareDistributionData = () => {
    try {
      if (!batchData || batchData.length === 0) return null
      
      const numericFields = getTableHeaders().filter(header => {
        return batchData.some(row => row && !isNaN(parseFloat(row[header])))
      })
      
      if (numericFields.length === 0) return null
      
      const scoreField = numericFields[0]
      
      // Create score ranges
      const ranges = ['0-20', '21-40', '41-60', '61-80', '81-100']
      const counts = [0, 0, 0, 0, 0]
      
      batchData.forEach(row => {
        if (!row) return
        const score = parseFloat(row[scoreField]) || 0
        if (score <= 20) counts[0]++
        else if (score <= 40) counts[1]++
        else if (score <= 60) counts[2]++
        else if (score <= 80) counts[3]++
        else counts[4]++
      })
      
      return {
        labels: ranges,
        datasets: [
          {
            label: 'Score Distribution',
            data: counts,
            backgroundColor: isDarkMode
              ? [
                  'rgba(255, 99, 132, 0.6)',
                  'rgba(255, 159, 64, 0.6)',
                  'rgba(255, 205, 86, 0.6)',
                  'rgba(75, 192, 192, 0.6)',
                  'rgba(153, 102, 255, 0.6)',
                ]
              : [
                  'rgba(255, 99, 132, 0.8)',
                  'rgba(255, 159, 64, 0.8)',
                  'rgba(255, 205, 86, 0.8)',
                  'rgba(75, 192, 192, 0.8)',
                  'rgba(153, 102, 255, 0.8)',
                ],
            borderColor: isDarkMode
              ? [
                  'rgba(255, 99, 132, 1)',
                'rgba(255, 159, 64, 1)',
                'rgba(255, 205, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
              ]
              : [
                  'rgba(255, 99, 132, 1)',
                  'rgba(255, 159, 64, 1)',
                  'rgba(255, 205, 86, 1)',
                  'rgba(75, 192, 192, 1)',
                  'rgba(153, 102, 255, 1)',
                ],
            borderWidth: 1,
          },
        ],
      }
    } catch (error) {
      console.error("Error preparing distribution data:", error)
      return null
    }
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: isDarkMode ? '#e2e8f0' : '#1e293b'
        }
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        ticks: {
          color: isDarkMode ? '#e2e8f0' : '#1e293b'
        },
        grid: {
          color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        ticks: {
          color: isDarkMode ? '#e2e8f0' : '#1e293b'
        },
        grid: {
          color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
        }
      }
    }
  }

  // Use the isDarkMode state that's already declared

  return (
    <div className={`container mx-auto p-6 space-y-8 ${isDarkMode ? 'bg-[#0d0d12] text-gray-100' : 'bg-white text-gray-900'} min-h-screen`}>
      {/* Hero Section */}
      <div className="text-center">
        <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>Student Data</h1>
      </div>

      {/* Batch Selection Card */}
      <Card className={`${isDarkMode ? 'bg-[#1a1a2e]/80 backdrop-blur-sm border border-purple-900/30 hover:glow-sm' : 'bg-white/90 backdrop-blur-sm border border-purple-100'} shadow-md hover:shadow-lg transition-all duration-300`}>
        <CardHeader>
          <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>
            Select Batch
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="batchSelect" className="block text-sm font-medium text-gray-700 mb-1">
              Available Batches
            </label>
            <Select
              id="batchSelect"
              value={selectedBatch?._id || ''}
              onChange={(e) => handleBatchSelect(e.target.value)}
              disabled={loading}
              className="rounded-lg"
            >
              <option value="">Choose a batch...</option>
              {batches.map(batch => (
                <option key={batch._id} value={batch._id}>
                  {batch.name}
                </option>
              ))}
            </Select>
          </div>
          
          {selectedBatch && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-blue-50 rounded-lg border">
              <div className="text-center">
                <p className="text-sm text-gray-600">Batch</p>
                <p className="font-semibold text-gray-900">{selectedBatch.name}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Created</p>
                <p className="font-semibold text-gray-900">{new Date(selectedBatch.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Records</p>
                <p className="font-semibold text-gray-900">{batchData.length}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card>
          <CardContent className="text-center py-8">
            <div className="text-4xl mb-4">⏳</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading data...</h3>
            <p className="text-gray-600">Please wait while we fetch the student data</p>
          </CardContent>
        </Card>
      )}

      {/* Error Message */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="text-center py-8">
            <div className="text-4xl mb-4">❌</div>
            <h3 className="text-xl font-semibold text-red-900 mb-2">Error Loading Data</h3>
            <p className="text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Data Display */}
      {selectedBatch && batchData.length > 0 && (
        <>
          {/* Charts Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Batch Comparison Chart */}
            <Card className={`${isDarkMode ? 'bg-[#1a1a2e]/80 backdrop-blur-sm border border-blue-900/30 hover:glow-sm' : 'bg-white/90 backdrop-blur-sm border border-blue-100'} shadow-md hover:shadow-lg transition-all duration-300`}>
              <CardHeader>
                <CardTitle className={`${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>
                  Batch Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                {prepareBatchComparisonData() ? (
                  <Bar 
                    data={prepareBatchComparisonData()} 
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top',
                          labels: {
                            color: isDarkMode ? '#e2e8f0' : '#1e293b'
                          }
                        },
                        title: {
                          display: false
                        }
                      },
                      scales: {
                        y: {
                          ticks: {
                            color: isDarkMode ? '#e2e8f0' : '#1e293b'
                          },
                          grid: {
                            color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
                          }
                        },
                        x: {
                          ticks: {
                            color: isDarkMode ? '#e2e8f0' : '#1e293b'
                          },
                          grid: {
                            color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
                          }
                        }
                      }
                    }}
                  />
                ) : (
                  <div className="text-center py-8">
                    <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>No comparison data available</p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Pie Chart */}
            <Card className={`${isDarkMode ? 'bg-[#1a1a2e]/80 backdrop-blur-sm border border-purple-900/30 hover:glow-sm' : 'bg-white/90 backdrop-blur-sm border border-purple-100'} shadow-md hover:shadow-lg transition-all duration-300`}>
              <CardHeader>
                <CardTitle className={`${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>
                  Score Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {prepareDistributionData() && (
                  <Pie 
                    data={prepareDistributionData()} 
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top',
                          labels: {
                            color: isDarkMode ? '#e2e8f0' : '#1e293b'
                          }
                        }
                      }
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Data Table */}
          <Card className={`${isDarkMode ? 'bg-[#1a1a2e]/80 backdrop-blur-sm border border-indigo-900/30 hover:glow-sm' : 'bg-white/90 backdrop-blur-sm border border-indigo-100'} shadow-md hover:shadow-lg transition-all duration-300`}>
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-indigo-300' : 'text-indigo-600'}`}>
                <span>📊</span>
                Student Data - {selectedBatch.name}
              </CardTitle>
              <CardDescription className="flex flex-wrap gap-4">
                <span className="flex items-center gap-1">
                  <span>📈</span>
                  {batchData.length} total records
                </span>
                <span className="flex items-center gap-1">
                  <span>🔍</span>
                  {filteredData.length} filtered
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search through all data..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`pl-10 rounded-lg ${isDarkMode ? 'bg-gray-800 text-gray-100 border-gray-700' : ''}`}
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  🔍
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-auto max-h-96 rounded-lg border">
                <Table>
                  <TableHeader className={`sticky top-0 ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
                    <TableRow className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
                      {getTableHeaders().map(header => (
                        <TableHead 
                          key={header} 
                          className={`font-semibold ${isDarkMode ? 'text-gray-200' : ''} cursor-pointer hover:bg-opacity-80`}
                          onClick={() => handleSort(header)}
                        >
                          <div className="flex items-center gap-1">
                            {header}
                            {sortConfig.key === header && (
                              <span className="ml-1">
                                {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                              </span>
                            )}
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.map((row, index) => (
                      <TableRow 
                        key={index} 
                        className={`${isDarkMode ? 'hover:bg-gray-800 border-gray-700' : `hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}`}
                      >
                        {getTableHeaders().map(header => (
                          <TableCell key={header} className={`whitespace-nowrap ${isDarkMode ? 'text-gray-300 border-gray-700' : ''}`}>
                            {row[header] || '-'}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* No Results */}
              {filteredData.length === 0 && searchTerm && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🔍</div>
                  <h3 className={`text-xl font-semibold mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>No Results Found</h3>
                  <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Try adjusting your search terms</p>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* No Data Message */}
      {selectedBatch && batchData.length === 0 && !loading && !error && (
        <Card>
          <CardContent className="text-center py-8">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600">This batch doesn't have any student data uploaded yet</p>
          </CardContent>
        </Card>
      )}

      {/* No Batch Selected */}
      {!selectedBatch && !loading && (
        <Card>
          <CardContent className="text-center py-8">
            <div className="text-4xl mb-4">👋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Student Data Viewer</h3>
            <p className="text-gray-600 mb-6">Select a batch from the dropdown above to view student data</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-lg mx-auto">
              <div className="flex flex-col items-center p-4 bg-blue-50 rounded-lg">
                <span className="text-2xl mb-2">🔍</span>
                <span className="text-sm font-medium text-gray-700">Search through data</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-green-50 rounded-lg">
                <span className="text-2xl mb-2">📊</span>
                <span className="text-sm font-medium text-gray-700">View in table format</span>
              </div>
              <div className="flex flex-col items-center p-4 bg-purple-50 rounded-lg">
                <span className="text-2xl mb-2">📱</span>
                <span className="text-sm font-medium text-gray-700">Mobile responsive</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default UserView
