import { useState } from 'react'

const BatchView = ({ batch, onBack, onRefresh }) => {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState('')

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Check if it's an Excel file
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
      ]
      
      if (validTypes.includes(selectedFile.type)) {
        setFile(selectedFile)
        setUploadError('')
      } else {
        setUploadError('Please select a valid Excel file (.xlsx or .xls)')
        setFile(null)
      }
    }
  }

  const handleFileUpload = async (e) => {
    e.preventDefault()
    if (!file) return

    setUploading(true)
    setUploadError('')
    setUploadSuccess('')

    const formData = new FormData()
    formData.append('excelFile', file)

    try {
      const response = await fetch(`/api/batches/${batch._id}/upload`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const result = await response.json()
      setUploadSuccess(`Successfully uploaded and processed ${result.studentsCount} students`)
      setFile(null)
      document.getElementById('excelFile').value = ''
      onRefresh()
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const getSubjects = () => {
    if (!batch.students || batch.students.length === 0) return []
    
    const firstStudent = batch.students[0]
    return Object.keys(firstStudent.marks || {})
  }

  const subjects = getSubjects()

  return (
    <div className="batch-view">
      <div className="batch-view-header">
        <button onClick={onBack} className="back-btn">
          ← Back to Batches
        </button>
        <h2>{batch.name}</h2>
        {batch.description && (
          <p className="batch-description">{batch.description}</p>
        )}
      </div>

      <div className="batch-content">
        {/* File Upload Section */}
        <div className="upload-section">
          <h3>Upload Student Data</h3>
          <form onSubmit={handleFileUpload} className="upload-form">
            <div className="file-input-group">
              <input
                type="file"
                id="excelFile"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="file-input"
              />
              <label htmlFor="excelFile" className="file-label">
                Choose Excel File
              </label>
            </div>

            {file && (
              <div className="selected-file">
                Selected: {file.name}
              </div>
            )}

            {uploadError && (
              <div className="error-message">
                {uploadError}
              </div>
            )}

            {uploadSuccess && (
              <div className="success-message">
                {uploadSuccess}
              </div>
            )}

            <button 
              type="submit" 
              disabled={!file || uploading}
              className="upload-btn"
            >
              {uploading ? 'Uploading...' : 'Upload & Process'}
            </button>
          </form>
        </div>

        {/* Students Table */}
        {batch.students && batch.students.length > 0 ? (
          <div className="students-section">
            <h3>Students ({batch.students.length})</h3>
            <div className="table-container">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Roll Number</th>
                    {subjects.map(subject => (
                      <th key={subject}>{subject}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {batch.students.map((student, index) => (
                    <tr key={index}>
                      <td>{student.name}</td>
                      <td>{student.rollNumber}</td>
                      {subjects.map(subject => (
                        <td key={subject}>
                          {student.marks[subject] || '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="empty-students">
            <p>No students uploaded yet. Upload an Excel file to get started.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default BatchView
