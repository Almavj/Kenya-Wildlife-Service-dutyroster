import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface Ranger {
  id: string;
  name: string;
  rank: 'Warden I' | 'Warden II' | 'Assistant Warden I' | 'Assistant Warden II' | 'Assistant Warden III' | 'Senior Sergeant' | 'Sergeant' | 'Corporal' | 'Ranger' | 'Driver';
  status: 'ON Duty' | 'OFF Duty' | 'Leave' | 'Sick off' | 'ADM';
  phone?: string;
  unavailableFrom?: string;
  unavailableTo?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface RosterAssignment {
  id: string;
  rangerId: string;
  date: string;
  shift?: 'day' | 'night';
  location: 'Gate' | 'Human Animal Conflict';
  createdAt: string;
}

export interface DutyRecord {
  id: string;
  startDate: string;
  endDate: string;
  type: 'daily' | 'weekly';
  assignments: RosterAssignment[];
  createdBy: string;
  createdAt: string;
}

interface DataContextType {
  rangers: Ranger[];
  currentRoster: RosterAssignment[];
  dutyHistory: DutyRecord[];
  addRanger: (ranger: Omit<Ranger, 'id' | 'createdAt'>) => void;
  updateRanger: (id: string, updates: Partial<Ranger>) => void;
  deleteRanger: (id: string) => void;
  generateRoster: (startDate: string, type: 'daily' | 'weekly') => void;
  getStatistics: () => { total: number; onDuty: number; offDuty: number; onLeave: number; sickOff: number; adm: number };
  exportData: () => void;
  clearAllData: () => void;
  getCurrentWeekRoster: () => RosterAssignment[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [rangers, setRangers] = useState<Ranger[]>([]);
  const [currentRoster, setCurrentRoster] = useState<RosterAssignment[]>([]);
  const [dutyHistory, setDutyHistory] = useState<DutyRecord[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const storedRangers = JSON.parse(localStorage.getItem('kws_rangers') || '[]');
    const storedRoster = JSON.parse(localStorage.getItem('kws_current_roster') || '[]');
    const storedHistory = JSON.parse(localStorage.getItem('kws_duty_history') || '[]');

    setRangers(storedRangers);
    setCurrentRoster(storedRoster);
    setDutyHistory(storedHistory);
  };

  const saveRangers = (newRangers: Ranger[]) => {
    setRangers(newRangers);
    localStorage.setItem('kws_rangers', JSON.stringify(newRangers));
  };

  const isRangerAvailable = (ranger: Ranger, date: string): boolean => {
    const checkDate = new Date(date);
    
    // Check if ranger has unavailable dates set
    if (ranger.unavailableFrom && ranger.unavailableTo) {
      const fromDate = new Date(ranger.unavailableFrom);
      const toDate = new Date(ranger.unavailableTo);
      
      if (checkDate >= fromDate && checkDate <= toDate) {
        return false;
      }
    }
    
    // Check automatic unavailability based on status
    if (ranger.status === 'OFF Duty' && ranger.unavailableFrom) {
      const fromDate = new Date(ranger.unavailableFrom);
      const toDate = new Date(fromDate.getTime() + 4 * 24 * 60 * 60 * 1000); // 4 days
      
      if (checkDate >= fromDate && checkDate <= toDate) {
        return false;
      }
    }
    
    if (ranger.status === 'ADM' && ranger.unavailableFrom) {
      const fromDate = new Date(ranger.unavailableFrom);
      const toDate = new Date(fromDate.getTime() + 2 * 24 * 60 * 60 * 1000); // 2 days
      
      if (checkDate >= fromDate && checkDate <= toDate) {
        return false;
      }
    }
    
    return ranger.status === 'ON Duty';
  };

  const addRanger = (rangerData: Omit<Ranger, 'id' | 'createdAt'>) => {
    const newRanger: Ranger = {
      ...rangerData,
      id: 'r' + Date.now(),
      createdAt: new Date().toISOString()
    };
    
    const updatedRangers = [...rangers, newRanger];
    saveRangers(updatedRangers);
  };

  const updateRanger = (id: string, updates: Partial<Ranger>) => {
    const updatedRangers = rangers.map(ranger =>
      ranger.id === id
        ? { ...ranger, ...updates, updatedAt: new Date().toISOString() }
        : ranger
    );
    saveRangers(updatedRangers);
  };

  const deleteRanger = (id: string) => {
    const updatedRangers = rangers.filter(ranger => ranger.id !== id);
    saveRangers(updatedRangers);
  };

  const generateRoster = (startDate: string, type: 'daily' | 'weekly') => {
    const startDateObj = new Date(startDate);
    const days = type === 'weekly' ? 7 : 1;
    let assignments: RosterAssignment[] = [];

    // Get last assignment index from localStorage to maintain rotation
    const lastAssignmentIndex = parseInt(localStorage.getItem('kws_last_assignment_index') || '0');
    let currentIndex = lastAssignmentIndex;

    for (let dayOffset = 0; dayOffset < days; dayOffset++) {
      const currentDate = new Date(startDateObj);
      currentDate.setDate(startDateObj.getDate() + dayOffset);
      const dateStr = currentDate.toISOString().split('T')[0];

      // Get available rangers for this specific date
      const availableRangers = rangers.filter(r => isRangerAvailable(r, dateStr));
      
      // Separate rangers by rank - only Rangers get gate duty
      const gateRangers = availableRangers.filter(r => r.rank === 'Ranger');
      const hacRangers = availableRangers.filter(r => r.rank !== 'Ranger');

      if (gateRangers.length < 4) {
        // Skip this day if not enough rangers available
        continue;
      }

      // Gate duty - Day shift (2 rangers)
      for (let i = 0; i < 2; i++) {
        const ranger = gateRangers[currentIndex % gateRangers.length];
        assignments.push({
          id: `gate_day_${dateStr}_${i}_${Date.now()}`,
          rangerId: ranger.id,
          date: dateStr,
          shift: 'day',
          location: 'Gate',
          createdAt: new Date().toISOString()
        });
        currentIndex++;
      }

      // Gate duty - Night shift (2 rangers)
      for (let i = 0; i < 2; i++) {
        const ranger = gateRangers[currentIndex % gateRangers.length];
        assignments.push({
          id: `gate_night_${dateStr}_${i}_${Date.now()}`,
          rangerId: ranger.id,
          date: dateStr,
          shift: 'night',
          location: 'Gate',
          createdAt: new Date().toISOString()
        });
        currentIndex++;
      }

      // Human Animal Conflict duty (all other ranks)
      hacRangers.forEach((ranger, index) => {
        assignments.push({
          id: `hac_${dateStr}_${index}_${Date.now()}`,
          rangerId: ranger.id,
          date: dateStr,
          location: 'Human Animal Conflict',
          createdAt: new Date().toISOString()
        });
      });
    }

    if (assignments.length === 0) {
      throw new Error('No assignments could be generated. Check ranger availability for the selected dates.');
    }

    // Save the current index for next rotation
    localStorage.setItem('kws_last_assignment_index', currentIndex.toString());

    // Update current roster
    setCurrentRoster(assignments);
    localStorage.setItem('kws_current_roster', JSON.stringify(assignments));

    // Calculate end date
    const endDate = type === 'weekly' 
      ? new Date(startDateObj.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      : startDate;

    // Save to history
    const dutyRecord: DutyRecord = {
      id: 'dr' + Date.now(),
      startDate,
      endDate,
      type,
      assignments,
      createdBy: user?.name || 'System User',
      createdAt: new Date().toISOString()
    };

    const updatedHistory = [dutyRecord, ...dutyHistory];
    setDutyHistory(updatedHistory);
    localStorage.setItem('kws_duty_history', JSON.stringify(updatedHistory));

    // Update ranger statuses for those assigned today
    const today = new Date().toISOString().split('T')[0];
    const todayAssignments = assignments.filter(a => a.date === today);
    const assignedRangerIds = todayAssignments.map(a => a.rangerId);
    
    const updatedRangers = rangers.map(ranger => {
      return assignedRangerIds.includes(ranger.id)
        ? { ...ranger, status: 'ON Duty' as const, updatedAt: new Date().toISOString() }
        : ranger;
    });
    saveRangers(updatedRangers);
  };

  const getCurrentWeekRoster = (): RosterAssignment[] => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    return currentRoster.filter(assignment => {
      const assignmentDate = new Date(assignment.date);
      return assignmentDate >= startOfWeek && assignmentDate <= endOfWeek;
    });
  };

  const getStatistics = () => {
    return {
      total: rangers.length,
      onDuty: rangers.filter(r => r.status === 'ON Duty').length,
      offDuty: rangers.filter(r => r.status === 'OFF Duty').length,
      onLeave: rangers.filter(r => r.status === 'Leave').length,
      sickOff: rangers.filter(r => r.status === 'Sick off').length,
      adm: rangers.filter(r => r.status === 'ADM').length
    };
  };

  const exportData = () => {
    const data = {
      rangers,
      dutyHistory,
      currentRoster,
      exportedAt: new Date().toISOString(),
      version: '1.0.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `kws-data-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    URL.revokeObjectURL(url);
  };

  const clearAllData = () => {
    localStorage.removeItem('kws_rangers');
    localStorage.removeItem('kws_duty_history');
    localStorage.removeItem('kws_current_roster');
    localStorage.removeItem('kws_last_assignment_index');
    
    setRangers([]);
    setCurrentRoster([]);
    setDutyHistory([]);
  };

  const value: DataContextType = {
    rangers,
    currentRoster,
    dutyHistory,
    addRanger,
    updateRanger,
    deleteRanger,
    generateRoster,
    getStatistics,
    exportData,
    clearAllData,
    getCurrentWeekRoster
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};