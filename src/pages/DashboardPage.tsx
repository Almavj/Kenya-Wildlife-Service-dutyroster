import React, { useState } from 'react';
import { Users, CalendarX, Clock, Plus, Calendar, Search, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData, Ranger } from '../contexts/DataContext';
import Modal from '../components/Modal';
import Message from '../components/Message';

const DashboardPage: React.FC = () => {
  const { user, hasRole, hasAnyRole } = useAuth();
  const { rangers, currentRoster, addRanger, updateRanger, deleteRanger, generateRoster, getStatistics, getCurrentWeekRoster } = useData();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showRangerModal, setShowRangerModal] = useState(false);
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [editingRanger, setEditingRanger] = useState<Ranger | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [showWeeklyTimetable, setShowWeeklyTimetable] = useState(false);

  const stats = getStatistics();
  const today = new Date();
  const weekRoster = getCurrentWeekRoster();

  const filteredRangers = rangers.filter(ranger =>
    ranger.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ranger.rank.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ranger.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRangerSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const status = formData.get('status') as Ranger['status'];
    const unavailableFrom = formData.get('unavailableFrom') as string;
    const unavailableTo = formData.get('unavailableTo') as string;

    // Validate date requirements for certain statuses
    if (['OFF Duty', 'Leave', 'Sick off', 'ADM'].includes(status) && !unavailableFrom) {
      setMessage({ type: 'error', text: 'Please specify unavailable dates for this status' });
      return;
    }

    const rangerData = {
      name: formData.get('name') as string,
      rank: formData.get('rank') as Ranger['rank'],
      status,
      phone: formData.get('phone') as string,
      unavailableFrom: unavailableFrom || undefined,
      unavailableTo: unavailableTo || undefined
    };

    try {
      if (editingRanger) {
        updateRanger(editingRanger.id, rangerData);
        setMessage({ type: 'success', text: 'Personnel updated successfully' });
      } else {
        addRanger(rangerData);
        setMessage({ type: 'success', text: 'Personnel added successfully' });
      }
      
      setShowRangerModal(false);
      setEditingRanger(null);
    } catch (error) {
      setMessage({ type: 'error', text: 'Error saving personnel' });
    }
  };

  const handleRosterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const startDate = formData.get('startDate') as string;
    const type = formData.get('type') as 'daily' | 'weekly';

    try {
      generateRoster(startDate, type);
      setMessage({ type: 'success', text: `${type === 'weekly' ? 'Weekly' : 'Daily'} duty roster generated successfully` });
      setShowRosterModal(false);
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Error generating roster' });
    }
  };

  const handleEditRanger = (ranger: Ranger) => {
    setEditingRanger(ranger);
    setShowRangerModal(true);
  };

  const handleDeleteRanger = (id: string) => {
    if (window.confirm('Are you sure you want to delete this personnel?')) {
      deleteRanger(id);
      setMessage({ type: 'success', text: 'Personnel deleted successfully' });
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'ON Duty': 'bg-green-100 text-green-800',
      'OFF Duty': 'bg-red-100 text-red-800',
      'Leave': 'bg-yellow-100 text-yellow-800',
      'Sick off': 'bg-orange-100 text-orange-800',
      'ADM': 'bg-purple-100 text-purple-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getTodayAssignments = () => {
    const todayStr = today.toISOString().split('T')[0];
    return currentRoster.filter(assignment => assignment.date === todayStr);
  };

  const groupAssignmentsByDay = () => {
    const grouped: { [key: string]: typeof currentRoster } = {};
    weekRoster.forEach(assignment => {
      if (!grouped[assignment.date]) {
        grouped[assignment.date] = [];
      }
      grouped[assignment.date].push(assignment);
    });
    return grouped;
  };

  const todayAssignments = getTodayAssignments();
  const groupedWeekRoster = groupAssignmentsByDay();

  return (
    <div className="w-full py-8 px-8 sm:px-12 lg:px-16">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-5xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-xl text-gray-600 mt-4">Welcome to your KWS Station Management Portal</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
        <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow card-enhanced">
          <div className="flex items-center">
            <div className="bg-blue-100 p-4 rounded-full">
              <Users className="text-3xl text-blue-600" size={40} />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">Total Personnel</p>
              <p className="text-4xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow card-enhanced">
          <div className="flex items-center">
            <div className="bg-green-100 p-4 rounded-full">
              <img src="/logo.png" alt="KWS Logo" className="w-10 h-10 object-contain" />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">On Duty</p>
              <p className="text-4xl font-bold text-gray-900">{stats.onDuty}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow card-enhanced">
          <div className="flex items-center">
            <div className="bg-red-100 p-4 rounded-full">
              <CalendarX className="text-3xl text-red-600" size={40} />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">Off Duty</p>
              <p className="text-4xl font-bold text-gray-900">{stats.offDuty}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow card-enhanced">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-4 rounded-full">
              <CalendarX className="text-3xl text-yellow-600" size={40} />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">On Leave</p>
              <p className="text-4xl font-bold text-gray-900">{stats.onLeave}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow card-enhanced">
          <div className="flex items-center">
            <div className="bg-purple-100 p-4 rounded-full">
              <Clock className="text-3xl text-purple-600" size={40} />
            </div>
            <div className="ml-6">
              <p className="text-lg font-medium text-gray-600">ADM</p>
              <p className="text-4xl font-bold text-gray-900">{stats.adm}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Duty Roster */}
      <div className="bg-white rounded-2xl shadow-lg mb-12">
        <div className="p-8 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold text-gray-900">Today's Duty Roster</h2>
            <span className="text-lg text-gray-500">
              {today.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
        </div>
        <div className="p-8">
          {todayAssignments.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="mx-auto text-6xl mb-6" size={80} />
              <p className="text-2xl font-medium">No duty roster for today</p>
              <p className="text-lg">Generate a roster to see today's assignments</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Day Shift - Gate */}
              <div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <div className="bg-yellow-100 p-3 rounded-full mr-4">
                    <Clock className="text-yellow-600" size={24} />
                  </div>
                  Gate - Day Shift
                </h3>
                <div className="space-y-4">
                  {todayAssignments
                    .filter(assignment => assignment.location === 'Gate' && assignment.shift === 'day')
                    .map(assignment => {
                      const ranger = rangers.find(r => r.id === assignment.rangerId);
                      if (!ranger) return null;

                      return (
                        <div key={assignment.id} className="bg-gray-50 p-6 rounded-xl flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="bg-red-100 p-3 rounded-full mr-6">
                              <span className="text-red-600 font-bold">G</span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-lg">{ranger.name}</p>
                              <p className="text-base text-gray-600">{ranger.rank}</p>
                            </div>
                          </div>
                          <span className="text-sm text-gray-500">6:00 AM - 6:00 PM</span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Night Shift - Gate */}
              <div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <div className="bg-indigo-100 p-3 rounded-full mr-4">
                    <Clock className="text-indigo-600" size={24} />
                  </div>
                  Gate - Night Shift
                </h3>
                <div className="space-y-4">
                  {todayAssignments
                    .filter(assignment => assignment.location === 'Gate' && assignment.shift === 'night')
                    .map(assignment => {
                      const ranger = rangers.find(r => r.id === assignment.rangerId);
                      if (!ranger) return null;

                      return (
                        <div key={assignment.id} className="bg-gray-50 p-6 rounded-xl flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="bg-red-100 p-3 rounded-full mr-6">
                              <span className="text-red-600 font-bold">G</span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-lg">{ranger.name}</p>
                              <p className="text-base text-gray-600">{ranger.rank}</p>
                            </div>
                          </div>
                          <span className="text-sm text-gray-500">6:00 PM - 6:00 AM</span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Human Animal Conflict */}
              <div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <div className="bg-orange-100 p-3 rounded-full mr-4">
                    <img src="/logo.png" alt="KWS Logo" className="w-6 h-6 object-contain" />
                  </div>
                  Human Animal Conflict
                </h3>
                <div className="space-y-4">
                  {todayAssignments
                    .filter(assignment => assignment.location === 'Human Animal Conflict')
                    .map(assignment => {
                      const ranger = rangers.find(r => r.id === assignment.rangerId);
                      if (!ranger) return null;

                      return (
                        <div key={assignment.id} className="bg-gray-50 p-6 rounded-xl flex items-center">
                          <div className="flex items-center">
                            <div className="bg-orange-100 p-3 rounded-full mr-6">
                              <span className="text-orange-600 font-bold">H</span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-lg">{ranger.name}</p>
                              <p className="text-base text-gray-600">{ranger.rank}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Weekly Timetable Dropdown */}
      {weekRoster.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg mb-12">
          <div className="p-8 border-b border-gray-200">
            <button
              onClick={() => setShowWeeklyTimetable(!showWeeklyTimetable)}
              className="flex items-center justify-between w-full text-left"
            >
              <h2 className="text-3xl font-bold text-gray-900">Weekly Timetable</h2>
              {showWeeklyTimetable ? (
                <ChevronUp className="text-gray-500" size={32} />
              ) : (
                <ChevronDown className="text-gray-500" size={32} />
              )}
            </button>
          </div>
          {showWeeklyTimetable && (
            <div className="p-8">
              <div className="space-y-8">
                {Object.entries(groupedWeekRoster)
                  .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                  .map(([date, assignments]) => (
                    <div key={date} className="border border-gray-200 rounded-xl p-6">
                      <h3 className="text-2xl font-semibold text-gray-900 mb-6">
                        {new Date(date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Gate Day */}
                        <div>
                          <h4 className="font-medium text-gray-700 mb-4 text-lg">Gate - Day Shift</h4>
                          <div className="space-y-3">
                            {assignments
                              .filter(a => a.location === 'Gate' && a.shift === 'day')
                              .map(assignment => {
                                const ranger = rangers.find(r => r.id === assignment.rangerId);
                                return ranger ? (
                                  <div key={assignment.id} className="flex justify-between items-center bg-red-50 p-3 rounded-lg">
                                    <span className="text-base font-medium">{ranger.name}</span>
                                    <span className="text-sm text-gray-500">6AM-6PM</span>
                                  </div>
                                ) : null;
                              })}
                          </div>
                        </div>
                        
                        {/* Gate Night */}
                        <div>
                          <h4 className="font-medium text-gray-700 mb-4 text-lg">Gate - Night Shift</h4>
                          <div className="space-y-3">
                            {assignments
                              .filter(a => a.location === 'Gate' && a.shift === 'night')
                              .map(assignment => {
                                const ranger = rangers.find(r => r.id === assignment.rangerId);
                                return ranger ? (
                                  <div key={assignment.id} className="flex justify-between items-center bg-indigo-50 p-3 rounded-lg">
                                    <span className="text-base font-medium">{ranger.name}</span>
                                    <span className="text-sm text-gray-500">6PM-6AM</span>
                                  </div>
                                ) : null;
                              })}
                          </div>
                        </div>

                        {/* Human Animal Conflict */}
                        <div>
                          <h4 className="font-medium text-gray-700 mb-4 text-lg">Human Animal Conflict</h4>
                          <div className="space-y-3">
                            {assignments
                              .filter(a => a.location === 'Human Animal Conflict')
                              .map(assignment => {
                                const ranger = rangers.find(r => r.id === assignment.rangerId);
                                return ranger ? (
                                  <div key={assignment.id} className="flex items-center bg-orange-50 p-3 rounded-lg">
                                    <span className="text-base font-medium">{ranger.name}</span>
                                  </div>
                                ) : null;
                              })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Personnel Management Section */}
      {hasAnyRole(['admin', 'corporal']) && (
        <div className="bg-white rounded-2xl shadow-lg">
          <div className="p-8 border-b border-gray-200">
            <div className="flex justify-between items-center flex-wrap gap-6">
              <h2 className="text-3xl font-bold text-gray-900">Personnel Management</h2>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowRangerModal(true)}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl transition-colors flex items-center text-lg"
                >
                  <Plus size={22} className="mr-3" />
                  Add Personnel
                </button>
                <button
                  onClick={() => setShowRosterModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition-colors flex items-center text-lg"
                >
                  <Calendar size={22} className="mr-3" />
                  Generate Roster
                </button>
              </div>
            </div>
            <div className="mt-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search personnel by name, rank, or status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-6 py-4 pl-14 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-lg"
                />
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={24} />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                  <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Unavailable Period</th>
                  <th className="px-8 py-6 text-left text-lg font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRangers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-6 text-center text-gray-500">
                      <div className="py-12">
                        <Users className="mx-auto text-6xl mb-6" size={80} />
                        <p className="text-2xl">No personnel found</p>
                        <p className="text-lg">Add personnel to start managing your station</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRangers.map(ranger => (
                    <tr key={ranger.id} className="hover:bg-gray-50">
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="text-lg font-medium text-gray-900">{ranger.name}</div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="text-lg text-gray-900">{ranger.rank}</div>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap">
                        <span className={`inline-flex items-center px-4 py-2 rounded-full text-base font-medium ${getStatusColor(ranger.status)}`}>
                          {ranger.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap text-lg text-gray-900">
                        {ranger.phone || 'N/A'}
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap text-lg text-gray-900">
                        {ranger.unavailableFrom && ranger.unavailableTo 
                          ? `${new Date(ranger.unavailableFrom).toLocaleDateString()} - ${new Date(ranger.unavailableTo).toLocaleDateString()}`
                          : 'N/A'
                        }
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap text-right text-lg font-medium">
                        <button
                          onClick={() => handleEditRanger(ranger)}
                          className="text-green-600 hover:text-green-900 mr-4"
                        >
                          <Edit size={20} />
                        </button>
                        <button
                          onClick={() => handleDeleteRanger(ranger.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 size={20} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Personnel Modal */}
      <Modal
        isOpen={showRangerModal}
        onClose={() => {
          setShowRangerModal(false);
          setEditingRanger(null);
        }}
        title={editingRanger ? 'Edit Personnel' : 'Add Personnel'}
      >
        <form onSubmit={handleRangerSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-lg font-medium text-gray-700">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              defaultValue={editingRanger?.name || ''}
              required
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            />
          </div>
          <div>
            <label htmlFor="rank" className="block text-lg font-medium text-gray-700">Rank</label>
            <select
              id="rank"
              name="rank"
              defaultValue={editingRanger?.rank || ''}
              required
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            >
              <option value="">Select Rank</option>
              <option value="Warden I">Warden I</option>
              <option value="Warden II">Warden II</option>
              <option value="Assistant Warden I">Assistant Warden I</option>
              <option value="Assistant Warden II">Assistant Warden II</option>
              <option value="Assistant Warden III">Assistant Warden III</option>
              <option value="Senior Sergeant">Senior Sergeant</option>
              <option value="Sergeant">Sergeant</option>
              <option value="Corporal">Corporal</option>
              <option value="Ranger">Ranger</option>
              <option value="Driver">Driver</option>
            </select>
          </div>
          <div>
            <label htmlFor="status" className="block text-lg font-medium text-gray-700">Status</label>
            <select
              id="status"
              name="status"
              defaultValue={editingRanger?.status || 'ON Duty'}
              required
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            >
              <option value="ON Duty">ON Duty</option>
              <option value="OFF Duty">OFF Duty (4 days)</option>
              <option value="Leave">Leave</option>
              <option value="Sick off">Sick off</option>
              <option value="ADM">ADM (2 days)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="unavailableFrom" className="block text-lg font-medium text-gray-700">Unavailable From</label>
              <input
                type="date"
                id="unavailableFrom"
                name="unavailableFrom"
                defaultValue={editingRanger?.unavailableFrom || ''}
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              />
            </div>
            <div>
              <label htmlFor="unavailableTo" className="block text-lg font-medium text-gray-700">Unavailable To</label>
              <input
                type="date"
                id="unavailableTo"
                name="unavailableTo"
                defaultValue={editingRanger?.unavailableTo || ''}
                className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
              />
            </div>
          </div>
          <div>
            <label htmlFor="phone" className="block text-lg font-medium text-gray-700">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              defaultValue={editingRanger?.phone || ''}
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            />
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => {
                setShowRangerModal(false);
                setEditingRanger(null);
              }}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 text-lg"
            >
              {editingRanger ? 'Update' : 'Add'} Personnel
            </button>
          </div>
        </form>
      </Modal>

      {/* Roster Generation Modal */}
      <Modal
        isOpen={showRosterModal}
        onClose={() => setShowRosterModal(false)}
        title="Generate Duty Roster"
      >
        <form onSubmit={handleRosterSubmit} className="space-y-6">
          <div>
            <label htmlFor="startDate" className="block text-lg font-medium text-gray-700">Start Date</label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              defaultValue={today.toISOString().split('T')[0]}
              required
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            />
          </div>
          <div>
            <label htmlFor="type" className="block text-lg font-medium text-gray-700">Roster Type</label>
            <select
              id="type"
              name="type"
              required
              className="mt-2 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-lg"
            >
              <option value="daily">Daily Roster</option>
              <option value="weekly">Weekly Roster</option>
            </select>
          </div>
          <div className="bg-blue-50 p-6 rounded-xl">
            <h4 className="font-medium text-blue-900 mb-3 text-lg">Duty Allocation:</h4>
            <ul className="text-base text-blue-800 space-y-2">
              <li>• Gate Duty: 2 Rangers (Day Shift) + 2 Rangers (Night Shift)</li>
              <li>• Human Animal Conflict: All other ranks (Wardens, Sergeants, Corporals, Drivers)</li>
              <li>• System checks availability dates before assignment</li>
              <li>• Personnel rotate automatically for fair distribution</li>
              <li>• Weekly roster generates for 7 consecutive days</li>
            </ul>
          </div>
          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={() => setShowRosterModal(false)}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-lg"
            >
              Generate Roster
            </button>
          </div>
        </form>
      </Modal>

      {/* Messages */}
      {message && (
        <Message
          type={message.type}
          message={message.text}
          onClose={() => setMessage(null)}
        />
      )}
    </div>
  );
};

export default DashboardPage;