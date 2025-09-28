# MERN Batch Management System

A full-stack application for managing student batches with Excel file upload and parsing capabilities.

## Features

- **Admin Dashboard**: Create and manage student batches
- **Excel Upload**: Upload Excel files with student data and marks
- **Data Parsing**: Automatic parsing of Excel files into structured data
- **Student View**: View parsed student data in a clean table format
- **Responsive Design**: Modern UI with mobile-friendly interface

## Tech Stack

- **Frontend**: React with Vite
- **Backend**: Node.js with Express
- **Database**: MongoDB with Mongoose
- **File Processing**: xlsx library for Excel parsing
- **File Upload**: Multer for handling file uploads

## Project Structure

```
crt/
├── backend/
│   ├── models/
│   │   └── Batch.js          # MongoDB schema for batches
│   ├── routes/
│   │   └── batches.js        # API routes for batch operations
│   └── server.js            # Express server setup
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BatchList.jsx    # Display all batches
│   │   │   ├── BatchForm.jsx    # Create new batch
│   │   │   └── BatchView.jsx    # View batch details & upload files
│   │   ├── App.jsx             # Main application component
│   │   └── App.css             # Application styles
│   └── vite.config.js         # Vite configuration with proxy
└── package.json               # Root package.json for scripts
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Start MongoDB** (if using local MongoDB):
   ```bash
   # On Windows
   mongod
   
   # On macOS/Linux
   sudo systemctl start mongod
   ```

3. **Start the development servers**:
   ```bash
   npm run dev
   ```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:5173`

### Environment Variables

Create a `.env` file in the backend directory (optional):
```
MONGODB_URI=mongodb://localhost:27017/batch-management
PORT=5000
```

## Usage

### For Admins

1. **Create a Batch**:
   - Navigate to "Create Batch"
   - Enter batch name (e.g., "Batch A", "Batch B")
   - Add optional description
   - Click "Create Batch"

2. **Upload Student Data**:
   - Click on a batch to view details
   - Click "Choose Excel File" and select your Excel file
   - Click "Upload & Process"

### Excel File Format

Your Excel file should have the following structure:
- **Column A**: Student Name
- **Column B**: Roll Number
- **Additional Columns**: Subject names with marks

Example:
| Name | Roll Number | Math | Science | English |
|------|-------------|------|---------|---------|
| John Doe | 001 | 85 | 90 | 78 |
| Jane Smith | 002 | 92 | 88 | 85 |

### For Users

1. **View Batches**: Navigate to "All Batches" to see available batches
2. **View Student Data**: Click on any batch to view the student data table

## API Endpoints

- `GET /api/test` - Test endpoint
- `GET /api/batches` - Get all batches
- `POST /api/batches` - Create new batch
- `GET /api/batches/:id` - Get specific batch with students
- `POST /api/batches/:id/upload` - Upload Excel file for batch

## Development

### Running Individual Services

**Backend only**:
```bash
npm run server
```

**Frontend only**:
```bash
npm run client
```

### File Structure Details

- **Backend**: Express server with MongoDB integration
- **Frontend**: React SPA with component-based architecture
- **Database**: MongoDB collections for batches and student data
- **File Upload**: Multer middleware for handling Excel files
- **Excel Parsing**: xlsx library for reading and parsing Excel data

## Troubleshooting

1. **MongoDB Connection Issues**:
   - Ensure MongoDB is running
   - Check connection string in server.js

2. **File Upload Issues**:
   - Ensure Excel file format is correct
   - Check file size limits

3. **CORS Issues**:
   - Backend has CORS enabled for all origins
   - Frontend proxy is configured in vite.config.js

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License
