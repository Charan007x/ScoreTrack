import { useState, useEffect } from 'react'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Select } from './ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { AlertCircle, CheckCircle, Upload, FileSpreadsheet, BarChart, Users, Database, MoreVertical, Trash2, Edit, X, Moon, Sun } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog'

const AdminDashboard = () => {
  // Dark theme with glow effects
  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [fileOverwrite, setFileOverwrite] = useState(false)
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [batchToEdit, setBatchToEdit] = useState(null)
  const [newBatchName, setNewBatchName] = useState('')
  const [isDarkMode, setIsDarkMode] = useState(true) // Default to dark mode

  // Form states
  const [batchName, setBatchName] = useState('')
  const [excelFile, setExcelFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetchBatches()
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
    } catch (error) {
      console.error('❌ Error fetching batches:', error)
      setError(`Failed to fetch batches: ${error.message}`)
    }
  }

  const handleCreateBatch = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      console.log('🔄 Creating batch:', batchName)
      const response = await fetch('/api/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: batchName })
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Server error:', errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const newBatch = await response.json()
      console.log('✅ Batch created successfully:', newBatch)
      setSuccess(`✅ Batch "${newBatch.name}" created successfully!`)
      setBatchName('')
      fetchBatches()
    } catch (err) {
      console.error('❌ Error creating batch:', err)
      setError(`❌ ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e) => {
    e.preventDefault()
    if (!excelFile || !selectedBatch) return

    setUploading(true)
    setError('')
    setSuccess('')

    const formData = new FormData()
    formData.append('excelFile', excelFile)
    formData.append('overwrite', fileOverwrite)

    try {
      const response = await fetch(`/api/batch/${selectedBatch._id}/upload`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const result = await response.json()
      setSuccess(`🎉 File uploaded successfully! Processed ${result.parsedData.length} rows.`)
      setExcelFile(null)
      document.getElementById('excelFile').value = ''
    } catch (err) {
      setError(`❌ ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const handleBatchSelect = (batch) => {
    setSelectedBatch(batch)
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
          file.type === 'application/vnd.ms-excel') {
        setExcelFile(file)
      } else {
        setError('❌ Please upload a valid Excel file (.xlsx or .xls)')
      }
    }
  }

  // Handle batch rename
  const handleOpenRenameDialog = (e, batch) => {
    e.stopPropagation();
    setBatchToEdit(batch);
    setNewBatchName(batch.name);
    setIsRenameDialogOpen(true);
  };

  const handleRenameBatch = async () => {
    if (!batchToEdit || !newBatchName.trim()) return;
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      console.log(`Renaming batch ${batchToEdit._id} to ${newBatchName}`);
      const response = await fetch(`/api/batch/${batchToEdit._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newBatchName })
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Rename error response:', errorText);
        throw new Error(`Failed to rename batch: ${response.status} ${response.statusText}`);
      }
      
      const updatedBatch = await response.json();
      console.log('Rename success, updated batch:', updatedBatch);
      
      // Update batches list
      setBatches(prevBatches => prevBatches.map(b => 
        b._id === updatedBatch._id ? updatedBatch : b
      ));
      
      // Update selected batch if it was the one renamed
      if (selectedBatch && selectedBatch._id === updatedBatch._id) {
        setSelectedBatch(updatedBatch);
      }
      
      setSuccess(`Batch renamed successfully to "${updatedBatch.name}"`);
      setIsRenameDialogOpen(false);
      
      // Refresh batches list
      fetchBatches();
    } catch (err) {
      console.error('Rename error:', err);
      setError(`Failed to rename batch: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle batch delete
  const handleOpenDeleteDialog = (e, batch) => {
    e.stopPropagation();
    setBatchToEdit(batch);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteBatch = async () => {
    if (!batchToEdit) return;
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      console.log(`Deleting batch ${batchToEdit._id}`);
      const response = await fetch(`/api/batch/${batchToEdit._id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Delete error response:', errorText);
        throw new Error(`Failed to delete batch: ${response.status} ${response.statusText}`);
      }
      
      console.log('Delete success');
      
      // Remove batch from list
      setBatches(prevBatches => prevBatches.filter(b => b._id !== batchToEdit._id));
      
      // Clear selected batch if it was the one deleted
      if (selectedBatch && selectedBatch._id === batchToEdit._id) {
        setSelectedBatch(null);
      }
      
      setSuccess(`Batch "${batchToEdit.name}" deleted successfully`);
      setIsDeleteDialogOpen(false);
      
      // Refresh batches list
      fetchBatches();
    } catch (err) {
      console.error('Delete error:', err);
      setError(`Failed to delete batch: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className={`container mx-auto p-6 space-y-8 ${isDarkMode ? 'bg-[#0d0d12] text-gray-100' : 'bg-white text-gray-900'} min-h-screen`}>
      {/* Hero Section with Theme Toggle */}
      <div className={`${isDarkMode ? 'bg-gradient-to-r from-blue-800 to-purple-900 border border-blue-700/30 glow-md' : 'bg-gradient-to-r from-blue-600 to-purple-600'} rounded-xl p-8 shadow-lg mb-8 flex justify-between items-center`}>
        <div>
          <h1 className={`text-3xl font-bold text-white mb-2 ${isDarkMode ? 'glow-text' : ''}`}>Admin Dashboard</h1>
          <p className={isDarkMode ? 'text-blue-200' : 'text-blue-100'}>Manage your batches and student data</p>
        </div>
        <Button 
          onClick={() => setIsDarkMode(!isDarkMode)} 
          variant="outline" 
          size="icon" 
          className={`rounded-full ${isDarkMode ? 'bg-blue-900/30 border-blue-700/30 text-blue-300 hover:glow-sm' : 'bg-white/20 border-white/30 text-white'}`}
        >
          {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className={`${isDarkMode ? 'bg-[#1a1a2e]/80 backdrop-blur-sm border border-blue-900/30 hover:glow-sm' : 'bg-white/90 backdrop-blur-sm border border-blue-100'} shadow-md hover:shadow-lg transition-all duration-300`}>
          <CardHeader className="pb-2">
            <CardTitle className={`text-lg flex items-center ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>
              <Database className={`h-5 w-5 mr-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-500'}`} />
              Total Batches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${isDarkMode ? 'text-blue-400 glow-text-sm' : 'text-blue-600'}`}>{batches.length}</p>
          </CardContent>
        </Card>
        
        <Card className={`${isDarkMode ? 'bg-[#1a1a2e]/80 backdrop-blur-sm border border-purple-900/30 hover:glow-sm' : 'bg-white/90 backdrop-blur-sm border border-purple-100'} shadow-md hover:shadow-lg transition-all duration-300`}>
          <CardHeader className="pb-2">
            <CardTitle className={`text-lg flex items-center ${isDarkMode ? 'text-purple-300' : 'text-purple-600'}`}>
              <Users className={`h-5 w-5 mr-2 ${isDarkMode ? 'text-purple-400' : 'text-purple-500'}`} />
              Selected Batch
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold ${isDarkMode ? 'text-purple-400 glow-text-sm' : 'text-purple-600'}`}>
              {selectedBatch ? selectedBatch.name : '—'}
            </p>
          </CardContent>
        </Card>
        
        <Card className={`${isDarkMode ? 'bg-[#1a1a2e]/80 backdrop-blur-sm border border-indigo-900/30 hover:glow-sm' : 'bg-white/90 backdrop-blur-sm border border-indigo-100'} shadow-md hover:shadow-lg transition-all duration-300`}>
          <CardHeader className="pb-2">
            <CardTitle className={`text-lg flex items-center ${isDarkMode ? 'text-indigo-300' : 'text-indigo-600'}`}>
              <BarChart className={`h-5 w-5 mr-2 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-500'}`} />
              View Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-sm font-medium ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
              Use the "View Data" tab to see student records
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Batch Card */}
        <Card className="bg-white/90 backdrop-blur-sm border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
              <span>➕</span>
              Create New Batch
            </CardTitle>
            <CardDescription>Start by creating a new batch for your students</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div>
                <label htmlFor="batchName" className="block text-sm font-medium text-gray-700 mb-1">
                  Batch Name
                </label>
                <Input
                  type="text"
                  id="batchName"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder="e.g., Batch A, Spring 2024, Class 10A"
                  required
                  className="rounded-lg border-blue-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <Button 
                type="submit" 
                disabled={loading || !batchName.trim()} 
                className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-300"
              >
                {loading ? '⏳ Creating...' : '🚀 Create Batch'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Upload Excel Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>📤</span>
              Upload Excel File
            </CardTitle>
            <CardDescription>Select a batch and upload your Excel file</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Choose Batch</label>
              <Select
                value={selectedBatch?._id || ''}
                onChange={(e) => {
                  const batch = batches.find(b => b._id === e.target.value)
                  if (batch) handleBatchSelect(batch)
                }}
                className="rounded-lg"
              >
                <option value="">Select a batch...</option>
                {batches.map(batch => (
                  <option key={batch._id} value={batch._id}>
                    {batch.name}
                  </option>
                ))}
              </Select>
            </div>

            {selectedBatch && (
              <div className="space-y-4">
                <div 
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    dragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
                  } ${excelFile ? 'bg-green-50 border-green-400' : 'hover:border-gray-400'}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('excelFile').click()}
                >
                  <input
                    type="file"
                    id="excelFile"
                    accept=".xlsx,.xls"
                    onChange={(e) => setExcelFile(e.target.files[0])}
                    className="hidden"
                  />
                  <Upload className="h-12 w-12 text-blue-500 mx-auto mb-2" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {excelFile ? excelFile.name : 'Drop Excel file here'}
                  </h3>
                  <p className="text-gray-600">
                    {excelFile ? 'Click to change file' : 'or click to browse'}
                  </p>
                </div>
                
                {excelFile && (
                  <div className="flex items-center mb-2">
                    <input
                      type="checkbox"
                      id="overwrite"
                      checked={fileOverwrite}
                      onChange={(e) => setFileOverwrite(e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="overwrite" className="ml-2 block text-sm text-gray-700">
                      Overwrite existing data (if any)
                    </label>
                  </div>
                )}
                
                <Button 
                  onClick={handleFileUpload}
                  disabled={!excelFile || uploading}
                  className="w-full rounded-lg bg-green-600 hover:bg-green-700 shadow-md"
                >
                  {uploading ? '⏳ Uploading...' : '🚀 Upload & Parse'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Batches List Card */}
      <Card className={`${isDarkMode ? 'border border-blue-700/30 bg-[#0d0d12] glow-md' : 'border border-gray-200 bg-white'} shadow-lg hover:shadow-xl transition-all duration-300 bg-opacity-80 backdrop-filter backdrop-blur-sm`}>
        <CardHeader className={`${isDarkMode ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-b border-blue-700/20' : 'bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100'} rounded-t-lg`}>
          <CardTitle className={`flex items-center gap-2 ${isDarkMode ? 'text-blue-300 glow-text-sm' : ''}`}>
            <span>📋</span>
            All Batches
          </CardTitle>
          <CardDescription className={isDarkMode ? 'text-blue-200/70' : ''}>Manage your existing batches</CardDescription>
        </CardHeader>
        <CardContent>
          {batches.length === 0 ? (
            <div className="text-center py-8">
              <div className={`text-4xl mb-4 ${isDarkMode ? 'glow-text' : ''}`}>📝</div>
              <p className={`text-lg mb-2 ${isDarkMode ? 'text-blue-300' : 'text-gray-600'}`}>No batches created yet</p>
              <p className={isDarkMode ? 'text-blue-200/70' : 'text-gray-500'}>Create your first batch to get started</p>
            </div>
          ) : (
            <div className={`overflow-hidden rounded-lg border ${isDarkMode ? 'border-blue-700/30' : ''}`}>
              <Table>
                <TableHeader>
                  <TableRow className={isDarkMode ? 'bg-[#1a1a2e]' : 'bg-gray-50'}>
                    <TableHead className={isDarkMode ? 'text-blue-300' : ''}>Name</TableHead>
                    <TableHead className={isDarkMode ? 'text-blue-300' : ''}>Date Created</TableHead>
                    <TableHead className={isDarkMode ? 'text-blue-300' : ''}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches.map(batch => (
                    <TableRow 
                      key={batch._id}
                      className={`cursor-pointer transition-all ${
                        isDarkMode 
                          ? `hover:bg-[#1a1a2e]/50 ${selectedBatch?._id === batch._id ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/20 shadow-md glow-sm' : ''}` 
                          : `hover:bg-slate-100 ${selectedBatch?._id === batch._id ? 'bg-gradient-to-r from-blue-50 to-purple-50 shadow-md' : ''}`
                      }`}
                      onClick={() => handleBatchSelect(batch)}
                    >
                      <TableCell className={`font-medium ${isDarkMode ? 'text-blue-100' : ''}`}>
                        <div className="flex items-center">
                          <Database className={`h-4 w-4 mr-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-500'}`} />
                          {batch.name}
                        </div>
                      </TableCell>
                      <TableCell className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
                        {new Date(batch.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className={`rounded-lg shadow-sm flex items-center gap-1 ${isDarkMode ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/20 hover:from-blue-900/30 hover:to-purple-900/30 border-blue-700/30 text-blue-300 hover:glow-sm' : 'bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 border-blue-200'} transition-all`}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleBatchSelect(batch)
                          }}
                        >
                          <FileSpreadsheet className="h-4 w-4 mr-1" /> Upload Excel
                        </Button>
                        <div className="relative group">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className={`h-8 w-8 rounded-full ${isDarkMode ? 'hover:bg-blue-900/30 text-blue-300' : 'hover:bg-blue-100'}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                          <div className={`absolute right-0 top-full mt-1 w-36 rounded-md border shadow-lg z-50 hidden group-hover:block transition-all duration-200 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 ${isDarkMode ? 'border-blue-700/30 bg-[#0d0d12] glow-sm' : 'border-gray-200 bg-white'}`}>
                            <div className="py-1">
                              <button 
                                className={`flex w-full items-center px-3 py-2 text-sm ${isDarkMode ? 'text-blue-300 hover:bg-gradient-to-r hover:from-blue-900/20 hover:to-purple-900/20' : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50'} transition-all`}
                                onClick={(e) => handleOpenRenameDialog(e, batch)}
                              >
                                <Edit className={`mr-2 h-4 w-4 ${isDarkMode ? 'text-blue-400' : 'text-blue-500'}`} />
                                Rename
                              </button>
                              <button 
                                className={`flex w-full items-center px-3 py-2 text-sm ${isDarkMode ? 'text-red-400 hover:bg-red-900/20' : 'text-red-600 hover:bg-red-50'} transition-all`}
                                onClick={(e) => handleOpenDeleteDialog(e, batch)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>



      {/* Messages */}
      {error && (
        <Card className="border-red-200 bg-red-50 shadow-md transition-all duration-300">
          <CardContent className="p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-3" />
              <p className="text-red-800">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}
      
      {success && (
        <Card className="border-green-200 bg-green-50 shadow-md transition-all duration-300">
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
              <p className="text-green-800">{success}</p>
            </div>
          </CardContent>
        </Card>
      )}
    
      {/* Dialogs */}
      <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
        <DialogContent className={`sm:max-w-[425px] ${isDarkMode ? 'bg-[#1a1a2e] border-blue-700/30 text-blue-100 glow-md' : 'bg-white border-gray-200'} shadow-lg`}>
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Rename Batch</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={newBatchName}
              onChange={(e) => setNewBatchName(e.target.value)}
              placeholder="Enter new batch name"
              className={`w-full ${isDarkMode ? 'bg-[#0d0d12] border-blue-900/30 text-blue-100' : ''}`}
            />
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsRenameDialogOpen(false)}
              className={isDarkMode ? 'border-blue-900/30 text-gray-300 hover:bg-blue-900/20' : ''}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleRenameBatch} 
              disabled={loading || !newBatchName.trim()}
              className={`${isDarkMode ? 'bg-gradient-to-r from-blue-800 to-purple-800 hover:from-blue-700 hover:to-purple-700 hover:glow-sm' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'} text-white`}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className={`sm:max-w-[425px] ${isDarkMode ? 'bg-[#1a1a2e] border-blue-700/30 text-blue-100 glow-md' : 'bg-white border-gray-200'} shadow-lg`}>
          <DialogHeader>
            <DialogTitle className={`text-xl font-semibold ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>Delete Batch</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>
              Are you sure you want to delete batch <span className="font-semibold">{batchToEdit?.name}</span>?
              This action cannot be undone.
            </p>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteDialogOpen(false)}
              className={isDarkMode ? 'border-blue-900/30 text-gray-300 hover:bg-blue-900/20' : ''}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleDeleteBatch} 
              disabled={loading}
              className={isDarkMode ? 'bg-red-900/80 hover:bg-red-900 text-red-100 border border-red-700/50 hover:glow-sm' : 'bg-red-600 text-white hover:bg-red-700'}
            >
              {loading ? 'Deleting...' : 'Delete Batch'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminDashboard
