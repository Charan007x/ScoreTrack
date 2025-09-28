import { useState } from 'react'

const BatchList = ({ batches, onBatchSelect, onRefresh }) => {
  const [loading, setLoading] = useState(false)

  const handleRefresh = async () => {
    setLoading(true)
    await onRefresh()
    setLoading(false)
  }

  return (
    <div className="batch-list">
      <div className="batch-list-header">
        <h2>All Batches</h2>
        <button 
          onClick={handleRefresh} 
          disabled={loading}
          className="refresh-btn"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {batches.length === 0 ? (
        <div className="empty-state">
          <p>No batches found. Create your first batch to get started!</p>
        </div>
      ) : (
        <div className="batch-grid">
          {batches.map(batch => (
            <div key={batch._id} className="batch-card">
              <div className="batch-card-header">
                <h3>{batch.name}</h3>
                <span className="batch-date">
                  {new Date(batch.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              {batch.description && (
                <p className="batch-description">{batch.description}</p>
              )}
              
              <div className="batch-stats">
                <span className="student-count">
                  {batch.students ? batch.students.length : 0} students
                </span>
              </div>
              
              <button 
                onClick={() => onBatchSelect(batch)}
                className="view-batch-btn"
              >
                View Batch
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default BatchList
