// Mock auth credentials
export const MOCK_CREDENTIALS = {
  email: 'test@test.com',
  password: '123456',
};

// Mock projects data
export const PROJECTS = [
  {
    id: 'PRJ-001',
    name: 'Skyline Tower Residential Complex',
    status: 'active',
    startDate: '2024-01-15',
    location: 'Mumbai, Maharashtra',
    description: '42-storey residential tower with 380 units',
    completion: 68,
    manager: 'Rajesh Kumar',
    color: '#3b82f6',
  },
  {
    id: 'PRJ-002',
    name: 'NH-48 Highway Expansion Phase 2',
    status: 'active',
    startDate: '2024-03-01',
    location: 'Pune–Mumbai Expressway, MH',
    description: '4-lane expansion over 28km stretch',
    completion: 41,
    manager: 'Priya Sharma',
    color: '#f97316',
  },
  {
    id: 'PRJ-003',
    name: 'Green Valley Commercial Hub',
    status: 'on-hold',
    startDate: '2023-11-20',
    location: 'Bangalore, Karnataka',
    description: 'Mixed-use development — retail + office',
    completion: 25,
    manager: 'Ankit Mehta',
    color: '#a855f7',
  },
  {
    id: 'PRJ-004',
    name: 'Central Metro Station Overhaul',
    status: 'completed',
    startDate: '2023-06-10',
    location: 'Chennai, Tamil Nadu',
    description: 'Structural renovation of Station Block C',
    completion: 100,
    manager: 'Sunita Pillai',
    color: '#22c55e',
  },
  {
    id: 'PRJ-005',
    name: 'Riverside Bridge Reconstruction',
    status: 'active',
    startDate: '2024-05-08',
    location: 'Ahmedabad, Gujarat',
    description: '260m bridge reconstruction over Sabarmati',
    completion: 12,
    manager: 'Deepak Joshi',
    color: '#f59e0b',
  },
];

export const PROJECT_STATUS = {
  active: { label: 'Active', color: '#22c55e', bg: 'var(--clr-green-dim)' },
  'on-hold': { label: 'On Hold', color: '#f97316', bg: 'var(--clr-orange-dim)' },
  completed: { label: 'Completed', color: '#3b82f6', bg: 'var(--clr-blue-dim)' },
  cancelled: { label: 'Cancelled', color: '#ef4444', bg: 'var(--clr-red-dim)' },
};

export const WEATHER_OPTIONS = [
  { value: '', label: 'Select weather condition' },
  { value: 'sunny', label: '☀️  Sunny' },
  { value: 'partly-cloudy', label: '⛅  Partly Cloudy' },
  { value: 'cloudy', label: '☁️  Cloudy' },
  { value: 'rainy', label: '🌧️  Rainy' },
  { value: 'stormy', label: '⛈️  Stormy' },
  { value: 'foggy', label: '🌫️  Foggy' },
];

export const ROLE_OPTIONS = [
  { value: 'Field Manager', label: 'Field Manager' },
  { value: 'Site Engineer', label: 'Site Engineer' },
  { value: 'Site Supervisor', label: 'Site Supervisor' },
  { value: 'Safety Officer', label: 'Safety Officer' },
  { value: 'Project Manager', label: 'Project Manager' },
  { value: 'Quantity Surveyor', label: 'Quantity Surveyor' },
];

export const DPR_INITIAL_STATE = {
  projectId: '',
  date: new Date().toISOString().split('T')[0],
  weather: '',
  workDescription: '',
  workerCount: '',
  photos: [],
  supervisorName: '',
  remarks: '',
};
