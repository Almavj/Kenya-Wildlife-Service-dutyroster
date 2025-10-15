import React, { useState } from 'react';
import { Calendar, Users, Clock, Download, Eye, Printer } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import Modal from '../components/Modal';

const HistoryPage: React.FC = () => {
  const { dutyHistory, rangers } = useData();
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const filteredHistory = dutyHistory.filter(record => {
    const recordDate = new Date(record.startDate);
    const recordYear = recordDate.getFullYear();
    const recordMonth = recordDate.getMonth();

    if (filterYear && recordYear !== parseInt(filterYear)) return false;
    if (filterMonth && recordMonth !== parseInt(filterMonth)) return false;
    if (filterType && record.type !== filterType) return false;

    return true;
  });

  const thisMonthRecords = dutyHistory.filter(record => {
    const recordDate = new Date(record.startDate);
    return recordDate.getFullYear() === currentYear && recordDate.getMonth() === currentMonth;
  });

  const totalAssignments = dutyHistory.reduce((total, record) => total + record.assignments.length, 0);

  const handleClearFilters = () => {
    setFilterMonth('');
    setFilterYear('');
    setFilterType('');
  };

  const handleExportHistory = () => {
    const dataToExport = {
      dutyHistory: filteredHistory,
      exportedAt: new Date().toISOString(),
      filters: { month: filterMonth, year: filterYear, type: filterType }
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `kws-duty-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    URL.revokeObjectURL(url);
  };

  const handlePrintRecord = (record: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const groupedAssignments = groupAssignmentsByDateAndShift(record.assignments);
    
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>KWS Duty Roster - ${record.type === 'weekly' ? 'Weekly' : 'Daily'}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              position: relative;
              font-size: 16px;
            }
            .print-watermark {
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              font-size: 300px;
              color: rgba(45, 80, 22, 0.08);
              z-index: -1;
              pointer-events: none;
              user-select: none;
            }
            .print-content {
              position: relative;
              z-index: 1;
            }
            .header { 
              text-align: center; 
              margin-bottom: 30px; 
              border-bottom: 3px solid #2d5016; 
              padding-bottom: 20px; 
            }
            .logo { 
              color: #2d5016; 
              font-size: 28px; 
              font-weight: bold; 
              margin-bottom: 10px;
            }
            .info-grid { 
              display: grid; 
              grid-template-columns: 1fr 1fr; 
              gap: 20px; 
              margin-bottom: 30px; 
            }
            .info-item { 
              padding: 15px; 
              background: #f5f5f5; 
              border-radius: 8px; 
              font-size: 16px;
            }
            .day-section { 
              margin-bottom: 30px; 
              page-break-inside: avoid; 
            }
            .day-title { 
              background: #2d5016; 
              color: white; 
              padding: 15px; 
              font-weight: bold; 
              font-size: 18px;
            }
            .shift-grid { 
              display: grid; 
              grid-template-columns: 1fr 1fr 1fr; 
              gap: 20px; 
              margin-top: 15px; 
            }
            .shift-section { 
              border: 2px solid #ddd; 
              padding: 20px; 
              border-radius: 8px; 
            }
            .shift-title { 
              font-weight: bold; 
              margin-bottom: 15px; 
              color: #2d5016; 
              font-size: 16px;
            }
            .ranger-item { 
              padding: 12px; 
              background: #f9f9f9; 
              margin-bottom: 8px; 
              border-radius: 5px; 
              font-size: 15px;
            }
            .footer { 
              margin-top: 40px; 
              text-align: center; 
              font-size: 14px; 
              color: #666; 
            }
            @media print { 
              body { margin: 0; }
              .print-watermark { display: block; }
            }
          </style>
        </head>
        <body>
          <div class="print-watermark">🐘</div>
          <div class="print-content">
            <div class="header">
              <div class="logo">🛡️ KENYA WILDLIFE SERVICE</div>
              <h2>${record.type === 'weekly' ? 'Weekly' : 'Daily'} Duty Roster</h2>
              <p>Period: ${new Date(record.startDate).toLocaleDateString()} - ${new Date(record.endDate).toLocaleDateString()}</p>
            </div>
            
            <div class="info-grid">
              <div class="info-item">
                <strong>Created By:</strong> ${record.createdBy}
              </div>
              <div class="info-item">
                <strong>Created On:</strong> ${new Date(record.createdAt).toLocaleDateString()}
              </div>
              <div class="info-item">
                <strong>Total Assignments:</strong> ${record.assignments.length}
              </div>
              <div class="info-item">
                <strong>Type:</strong> ${record.type.charAt(0).toUpperCase() + record.type.slice(1)}
              </div>
            </div>

            ${Object.entries(groupedAssignments)
              .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
              .map(([date, shifts]) => `
                <div class="day-section">
                  <div class="day-title">
                    ${new Date(date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                  <div class="shift-grid">
                    <div class="shift-section">
                      <div class="shift-title">Gate - Day Shift (6:00 AM - 6:00 PM)</div>
                      ${(shifts as any).day
                        .filter((a: any) => a.location === 'Gate')
                        .map((assignment: any) => {
                          const ranger = rangers.find(r => r.id === assignment.rangerId);
                          return `<div class="ranger-item">${ranger?.name || 'Unknown'} - ${ranger?.rank || 'N/A'}</div>`;
                        }).join('')}
                    </div>
                    <div class="shift-section">
                      <div class="shift-title">Gate - Night Shift (6:00 PM - 6:00 AM)</div>
                      ${(shifts as any).night
                        .filter((a: any) => a.location === 'Gate')
                        .map((assignment: any) => {
                          const ranger = rangers.find(r => r.id === assignment.rangerId);
                          return `<div class="ranger-item">${ranger?.name || 'Unknown'} - ${ranger?.rank || 'N/A'}</div>`;
                        }).join('')}
                    </div>
                    <div class="shift-section">
                      <div class="shift-title">Human Animal Conflict</div>
                      ${(shifts as any).hac
                        .map((assignment: any) => {
                          const ranger = rangers.find(r => r.id === assignment.rangerId);
                          return `<div class="ranger-item">${ranger?.name || 'Unknown'} - ${ranger?.rank || 'N/A'}</div>`;
                        }).join('')}
                    </div>
                  </div>
                </div>
              `).join('')}

            <div class="footer">
              <p>Kenya Wildlife Service - Station Management Portal</p>
              <p>Printed on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const viewRosterDetails = (record: any) => {
    setSelectedRecord(record);
  };

  const groupAssignmentsByDateAndShift = (assignments: any[]) => {
    const grouped: { [key: string]: { day: any[], night: any[], hac: any[] } } = {};
    
    assignments.forEach(assignment => {
      if (!grouped[assignment.date]) {
        grouped[assignment.date] = { day: [], night: [], hac: [] };
      }
      
      if (assignment.location === 'Gate') {
        if (assignment.shift === 'day') {
          grouped[assignment.date].day.push(assignment);
        } else if (assignment.shift === 'night') {
          grouped[assignment.date].night.push(assignment);
        }
      } else if (assignment.location === 'Human Animal Conflict') {
        grouped[assignment.date].hac.push(assignment);
      }
    });
    
    return grouped;
  };

  return (
    <div className="w-full py-8 px-8 sm:px-12 lg:px-16">
      <div className="mb-12">
        <h1 className="text-5xl font-bold text-gray-900">Duty History</h1>
        <p className="text-xl text-gray-600 mt-4">Historical records of duty rosters and personnel assignments</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg mb-12 p-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label htmlFor="filterMonth" className="block text-lg font-medium text-gray-700">Month</label>
            <select
              id="filterMonth"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            >
              <option value="">All Months</option>
              {months.map((month, index) => (
                <option key={index} value={index}>{month}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filterYear" className="block text-lg font-medium text-gray-700">Year</label>
            <select
              id="filterYear"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            >
              <option value="">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filterType" className="block text-lg font-medium text-gray-700">Type</label>
            <select
              id="filterType"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            >
              <option value="">All Types</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl transition-colors text-lg"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* History Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-white p-8 rounded-2xl shadow-lg card-enhanced">
          <div className="flex items-center">
            <div className="bg-blue-100 p-4 rounded-full">
              <Calendar className="text-3xl text-blue-600" size={40} />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">Total Rosters</p>
              <p className="text-4xl font-bold text-gray-900">{dutyHistory.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg card-enhanced">
          <div className="flex items-center">
            <div className="bg-green-100 p-4 rounded-full">
              <Users className="text-3xl text-green-600" size={40} />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">Total Assignments</p>
              <p className="text-4xl font-bold text-gray-900">{totalAssignments}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg card-enhanced">
          <div className="flex items-center">
            <div className="bg-purple-100 p-4 rounded-full">
              <Clock className="text-3xl text-purple-600" size={40} />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">This Month</p>
              <p className="text-4xl font-bold text-gray-900">{thisMonthRecords.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl shadow-lg">
        <div className="p-8 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold text-gray-900">Duty History Records</h2>
            <div className="flex space-x-4">
              <button
                onClick={handleExportHistory}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl transition-colors flex items-center text-lg"
              >
                <Download size={22} className="mr-3" />
                Export
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Start Date</th>
                <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">End Date</th>
                <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Personnel Assigned</th>
                <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Created By</th>
                <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-6 text-center text-gray-500">
                    <div className="py-12">
                      <Calendar className="mx-auto text-6xl mb-6" size={80} />
                      <p className="text-2xl">No duty history records found</p>
                      <p className="text-lg">Start by creating duty rosters to build your history</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredHistory.map(record => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-8 py-6 whitespace-nowrap text-lg text-gray-900">
                      {new Date(record.startDate).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-lg text-gray-900">
                      {new Date(record.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <span className={`inline-flex items-center px-4 py-2 rounded-full text-base font-medium ${
                        record.type === 'weekly' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {record.type}
                      </span>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-lg text-gray-900">
                      {record.assignments.length} assignments
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-lg text-gray-900">
                      {record.createdBy}
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-right text-lg font-medium">
                      <button
                        onClick={() => viewRosterDetails(record)}
                        className="text-green-600 hover:text-green-900 mr-4"
                        title="View Details"
                      >
                        <Eye size={20} />
                      </button>
                      <button
                        onClick={() => handlePrintRecord(record)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Print Roster"
                      >
                        <Printer size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Roster Details Modal */}
      {selectedRecord && (
        <Modal
          isOpen={!!selectedRecord}
          onClose={() => setSelectedRecord(null)}
          title={`${selectedRecord.type === 'weekly' ? 'Weekly' : 'Daily'} Roster Details`}
          size="xl"
        >
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-lg font-medium text-gray-600">Start Date</p>
                <p className="text-xl text-gray-900">{new Date(selectedRecord.startDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-lg font-medium text-gray-600">End Date</p>
                <p className="text-xl text-gray-900">{new Date(selectedRecord.endDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-lg font-medium text-gray-600">Type</p>
                <p className="text-xl text-gray-900 capitalize">{selectedRecord.type}</p>
              </div>
              <div>
                <p className="text-lg font-medium text-gray-600">Created By</p>
                <p className="text-xl text-gray-900">{selectedRecord.createdBy}</p>
              </div>
            </div>
            
            <div className="flex justify-end mb-6">
              <button
                onClick={() => handlePrintRecord(selectedRecord)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition-colors flex items-center text-lg"
              >
                <Printer size={22} className="mr-3" />
                Print Roster
              </button>
            </div>
            
            <div>
              <p className="text-lg font-medium text-gray-600 mb-6">Duty Assignments</p>
              <div className="space-y-8">
                {Object.entries(groupAssignmentsByDateAndShift(selectedRecord.assignments))
                  .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                  .map(([date, shifts]) => (
                    <div key={date} className="border border-gray-200 rounded-xl p-6">
                      <h4 className="font-medium text-gray-900 mb-4 text-xl">
                        {new Date(date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </h4>
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Gate Day Shift */}
                        <div>
                          <h5 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
                            <Clock size={20} className="mr-2" />
                            Gate - Day Shift (6:00 AM - 6:00 PM)
                          </h5>
                          <div className="space-y-3">
                            {(shifts as any).day.map((assignment: any) => {
                              const ranger = rangers.find(r => r.id === assignment.rangerId);
                              return (
                                <div key={assignment.id} className="flex justify-between items-center bg-yellow-50 p-3 rounded-lg">
                                  <span className="text-base font-medium">{ranger?.name || 'Unknown Personnel'}</span>
                                  <span className="text-sm text-gray-500">{ranger?.rank || 'N/A'}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        
                        {/* Gate Night Shift */}
                        <div>
                          <h5 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
                            <Clock size={20} className="mr-2" />
                            Gate - Night Shift (6:00 PM - 6:00 AM)
                          </h5>
                          <div className="space-y-3">
                            {(shifts as any).night.map((assignment: any) => {
                              const ranger = rangers.find(r => r.id === assignment.rangerId);
                              return (
                                <div key={assignment.id} className="flex justify-between items-center bg-indigo-50 p-3 rounded-lg">
                                  <span className="text-base font-medium">{ranger?.name || 'Unknown Personnel'}</span>
                                  <span className="text-sm text-gray-500">{ranger?.rank || 'N/A'}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Human Animal Conflict */}
                        <div>
                          <h5 className="text-lg font-medium text-gray-700 mb-3 flex items-center">
                            <img src="/logo.png" alt="KWS Logo" className="w-5 h-5 mr-2 object-contain" />
                            Human Animal Conflict
                          </h5>
                          <div className="space-y-3">
                            {(shifts as any).hac.map((assignment: any) => {
                              const ranger = rangers.find(r => r.id === assignment.rangerId);
                              return (
                                <div key={assignment.id} className="flex items-center bg-orange-50 p-3 rounded-lg">
                                  <span className="text-base font-medium">{ranger?.name || 'Unknown Personnel'}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default HistoryPage;