import React, { useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Navigation,
  Compass,
  Layers,
  Search,
  Filter,
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';

export interface FleetVehicle {
  id: string;
  name: string;
  code: string;
  tenantName: string;
  locationName: string;
  position: { lat: number; lng: number };
  status: 'active' | 'en_route' | 'idle' | 'maintenance';
  driver: string;
  speedKmh: number;
  batteryLevel: number;
  assignedMission: string;
}

const INITIAL_FLEET: FleetVehicle[] = [
  {
    id: 'veh-001',
    name: 'AeroFleet Nile Express 1',
    code: 'AF-CAI-01',
    tenantName: 'AeroFleet Mobility',
    locationName: 'Cairo HQ & Nile Terminal, Egypt',
    position: { lat: 30.0444, lng: 31.2357 },
    status: 'en_route',
    driver: 'Tarek Mansour',
    speedKmh: 68,
    batteryLevel: 84,
    assignedMission: 'Cairo Airport to New Administrative Capital VIP Shuttle',
  },
  {
    id: 'veh-002',
    name: 'AeroFleet Med Cruiser',
    code: 'AF-ALX-02',
    tenantName: 'AeroFleet Mobility',
    locationName: 'Alexandria Sea Terminal, Egypt',
    position: { lat: 31.2001, lng: 29.9187 },
    status: 'active',
    driver: 'Youssef El-Sayed',
    speedKmh: 42,
    batteryLevel: 92,
    assignedMission: 'Port Logistics Dispatch & Sensor Telemetry Scan',
  },
  {
    id: 'veh-003',
    name: 'Gulf Express Alpha',
    code: 'JEK-DXB-01',
    tenantName: 'JEKTIER AI HQ',
    locationName: 'Dubai Logistics Hub, UAE',
    position: { lat: 25.2048, lng: 55.2708 },
    status: 'en_route',
    driver: 'Sultan Al-Maktoum',
    speedKmh: 95,
    batteryLevel: 76,
    assignedMission: 'Autonomous Courier Express to DIFC Center',
  },
  {
    id: 'veh-004',
    name: 'EuroTrans Continental',
    code: 'ET-FRA-01',
    tenantName: 'AeroFleet Europe',
    locationName: 'Frankfurt Hub, Germany',
    position: { lat: 50.1109, lng: 8.6821 },
    status: 'active',
    driver: 'Lukas Weber',
    speedKmh: 110,
    batteryLevel: 68,
    assignedMission: 'Frankfurt Airport Cargo Route to Gateway Gardens',
  },
  {
    id: 'veh-005',
    name: 'Thames Shuttle 3',
    code: 'LDN-09',
    tenantName: 'NileTech International',
    locationName: 'London City Airport, UK',
    position: { lat: 51.5074, lng: -0.1278 },
    status: 'idle',
    driver: 'Oliver Davies',
    speedKmh: 0,
    batteryLevel: 98,
    assignedMission: 'Standby for Autonomous VIP Dispatch',
  },
  {
    id: 'veh-006',
    name: 'Tokyo Bay Cruiser',
    code: 'TYO-88',
    tenantName: 'HelioCare Health',
    locationName: 'Tokyo Haneda Hub, Japan',
    position: { lat: 35.6762, lng: 139.6503 },
    status: 'active',
    driver: 'Kenji Sato',
    speedKmh: 54,
    batteryLevel: 81,
    assignedMission: 'Medical Diagnostic Asset Delivery',
  },
];

// Helper to center map smoothly
function MapCenterController({ center, zoom }: { center: { lat: number; lng: number }; zoom: number }) {
  const map = useMap();
  React.useEffect(() => {
    if (map) {
      map.panTo(center);
      map.setZoom(zoom);
    }
  }, [map, center, zoom]);
  return null;
}

export const GoogleMapsFleetTab: React.FC = () => {
  const [vehicles] = useState<FleetVehicle[]>(INITIAL_FLEET);
  const [selectedVehicle, setSelectedVehicle] = useState<FleetVehicle | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentCenter, setCurrentCenter] = useState({ lat: 30.0444, lng: 31.2357 });
  const [currentZoom, setCurrentZoom] = useState(4);

  // Read Maps API Key from environment or fallback to provisioned key
  const mapsApiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || firebaseConfig.apiKey || '';

  const filteredVehicles = vehicles.filter(v => {
    const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleSelectVehicle = (vehicle: FleetVehicle) => {
    setSelectedVehicle(vehicle);
    setCurrentCenter(vehicle.position);
    setCurrentZoom(11);
  };

  const getStatusBadge = (status: FleetVehicle['status']) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Active</span>;
      case 'en_route':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20">En Route</span>;
      case 'idle':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">Idle</span>;
      case 'maintenance':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-red-500/10 text-red-400 border border-red-500/20">Maintenance</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="p-6 rounded-2xl bg-[#0E1322] border border-gray-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <span>Google Maps Global Operations Center</span>
                <span className="text-xs font-mono font-normal px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  @vis.gl/react-google-maps v1.10
                </span>
              </h2>
              <p className="text-sm text-gray-400 mt-0.5">
                Real-time geospatial tracking for international fleet assets, tenant dispatches, and global AI workforce locations.
              </p>
            </div>
          </div>
        </div>

        {/* Global summary stats */}
        <div className="flex items-center space-x-3 rtl:space-x-reverse text-xs">
          <div className="px-3 py-2 rounded-xl bg-[#151C30] border border-gray-700/60 text-center">
            <div className="text-gray-400">Total Tracked</div>
            <div className="text-white font-mono font-bold text-sm mt-0.5">{vehicles.length}</div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#151C30] border border-gray-700/60 text-center">
            <div className="text-emerald-400">En Route / Active</div>
            <div className="text-emerald-300 font-mono font-bold text-sm mt-0.5">
              {vehicles.filter(v => v.status === 'en_route' || v.status === 'active').length}
            </div>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#151C30] border border-gray-700/60 text-center">
            <div className="text-blue-400">Global Hubs</div>
            <div className="text-blue-300 font-mono font-bold text-sm mt-0.5">6 Cities</div>
          </div>
        </div>
      </div>

      {/* Control Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 absolute start-3 top-3 text-gray-500 pointer-events-none" />
            <input
              type="text"
              aria-label="Search fleet vehicles, cities, or tenants"
              placeholder="Search assets, cities, tenants..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full ps-9 pe-4 py-2 bg-[#121828] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-hidden focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 bg-[#121828] border border-gray-800 rounded-xl px-2.5 py-1">
            <Filter className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <select
              aria-label="Filter fleet by vehicle status"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-hidden py-1 cursor-pointer w-full"
            >
              <option value="all" className="bg-[#121828]">All Statuses</option>
              <option value="en_route" className="bg-[#121828]">En Route</option>
              <option value="active" className="bg-[#121828]">Active</option>
              <option value="idle" className="bg-[#121828]">Idle</option>
              <option value="maintenance" className="bg-[#121828]">Maintenance</option>
            </select>
          </div>
        </div>

        {/* Quick jump to hub buttons */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => {
              setCurrentCenter({ lat: 30.0444, lng: 31.2357 });
              setCurrentZoom(7);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#151C30] hover:bg-[#1C2642] text-xs text-gray-300 font-medium transition-colors"
          >
            Cairo HQ
          </button>
          <button
            onClick={() => {
              setCurrentCenter({ lat: 25.2048, lng: 55.2708 });
              setCurrentZoom(10);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#151C30] hover:bg-[#1C2642] text-xs text-gray-300 font-medium transition-colors"
          >
            Dubai
          </button>
          <button
            onClick={() => {
              setCurrentCenter({ lat: 50.1109, lng: 8.6821 });
              setCurrentZoom(8);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#151C30] hover:bg-[#1C2642] text-xs text-gray-300 font-medium transition-colors"
          >
            Frankfurt
          </button>
          <button
            onClick={() => {
              setCurrentCenter({ lat: 28, lng: 45 });
              setCurrentZoom(3);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-medium hover:bg-blue-600/30 transition-colors"
          >
            Reset World View
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Map & Asset List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Container */}
        <div className="lg:col-span-2 rounded-2xl bg-[#0E1322] border border-gray-800 overflow-hidden shadow-2xl relative">
          <div className="h-[360px] sm:h-[440px] lg:h-[520px] w-full relative">
            <APIProvider apiKey={mapsApiKey} solutionChannel="GMP_visgl_reactgooglemaps_v1_all">
              <GoogleMap
                id="jektier-fleet-map"
                mapId="DEMO_MAP_ID"
                defaultCenter={currentCenter}
                defaultZoom={currentZoom}
                gestureHandling="greedy"
                disableDefaultUI={false}
                style={{ width: '100%', height: '100%' }}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              >
                <MapCenterController center={currentCenter} zoom={currentZoom} />

                {filteredVehicles.map(vehicle => {
                  const isSelected = selectedVehicle?.id === vehicle.id;
                  return (
                    <AdvancedMarker
                      key={vehicle.id}
                      position={vehicle.position}
                      title={vehicle.name}
                      onClick={() => setSelectedVehicle(vehicle)}
                    >
                      <div className="relative group cursor-pointer transition-transform hover:scale-110">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg border-2 ${
                            isSelected
                              ? 'bg-blue-600 border-white text-white scale-125'
                              : vehicle.status === 'en_route'
                              ? 'bg-blue-500 border-blue-200 text-white'
                              : vehicle.status === 'active'
                              ? 'bg-emerald-500 border-emerald-200 text-white'
                              : 'bg-gray-700 border-gray-400 text-gray-200'
                          }`}
                        >
                          <Navigation className={`w-4 h-4 ${vehicle.speedKmh > 0 ? 'animate-pulse' : ''}`} />
                        </div>
                        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 text-[10px] text-gray-200 px-1.5 py-0.5 rounded-sm font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                          {vehicle.code}
                        </div>
                      </div>
                    </AdvancedMarker>
                  );
                })}

                {selectedVehicle && (
                  <InfoWindow
                    position={selectedVehicle.position}
                    onCloseClick={() => setSelectedVehicle(null)}
                  >
                    <div className="p-2 text-gray-900 max-w-xs space-y-2">
                      <div className="flex items-center justify-between border-b border-gray-200 pb-1">
                        <span className="font-bold text-xs">{selectedVehicle.name}</span>
                        <span className="font-mono text-[10px] text-gray-500">{selectedVehicle.code}</span>
                      </div>
                      <p className="text-[11px] text-gray-600">{selectedVehicle.locationName}</p>
                      <div className="grid grid-cols-2 gap-1.5 text-[10px] bg-gray-50 p-1.5 rounded-sm border border-gray-100">
                        <div>
                          <span className="text-gray-500">Speed:</span>{' '}
                          <span className="font-bold">{selectedVehicle.speedKmh} km/h</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Battery:</span>{' '}
                          <span className="font-bold">{selectedVehicle.batteryLevel}%</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-gray-500">Driver:</span>{' '}
                          <span className="font-semibold">{selectedVehicle.driver}</span>
                        </div>
                      </div>
                      <div className="text-[10px] text-blue-600 font-medium">
                        Mission: {selectedVehicle.assignedMission}
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </APIProvider>
          </div>
        </div>

        {/* Sidebar Asset Directory */}
        <div className="rounded-2xl bg-[#0E1322] border border-gray-800 p-4 flex flex-col h-[520px]">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800">
            <h3 className="font-semibold text-white text-sm flex items-center space-x-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <span>Fleet Asset Directory</span>
            </h3>
            <span className="text-xs text-gray-400 font-mono">
              {filteredVehicles.length} of {vehicles.length}
            </span>
          </div>

          <div className="divide-y divide-gray-800/60 overflow-y-auto flex-1 mt-2 pe-1 space-y-1">
            {filteredVehicles.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">
                No fleet assets match the current filter criteria.
              </div>
            ) : filteredVehicles.map(v => {
              const isSelected = selectedVehicle?.id === v.id;
              return (
                <div
                  key={v.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectVehicle(v)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectVehicle(v);
                    }
                  }}
                  className={`p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-600/15 border border-blue-500/40'
                      : 'hover:bg-[#121828] border border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-sm text-white flex items-center gap-1.5">
                        <span>{v.name}</span>
                      </div>
                      <div className="text-xs text-gray-400 font-mono mt-0.5">{v.code} · {v.tenantName}</div>
                    </div>
                    {getStatusBadge(v.status)}
                  </div>

                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
                    <MapPin className="w-3 h-3 text-gray-500 shrink-0" />
                    <span className="truncate">{v.locationName}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-800/40 text-[11px] text-gray-400 font-mono">
                    <div>Speed: <span className="text-white font-medium">{v.speedKmh} km/h</span></div>
                    <div>Battery: <span className="text-emerald-400 font-medium">{v.batteryLevel}%</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
