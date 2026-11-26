import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDistance,formatDuration,getDrivingRoutes,stepLabel, type DrivingRoute, type Place } from '@/lib/navigation';
import { reportCategories } from '@/lib/reports';
describe('Traffic reports',()=>{
  it('includes police presence',()=>expect(reportCategories).toContain('Police'));
  it('includes traffic jams',()=>expect(reportCategories).toContain('Traffic jam'));
  it('includes road accidents',()=>expect(reportCategories).toContain('Accident'));
  it('includes road closures',()=>expect(reportCategories).toContain('Road closure'));
  it('includes road hazards',()=>expect(reportCategories).toContain('Hazard'));
  it('includes construction work',()=>expect(reportCategories).toContain('Construction'));
  it('includes speed cameras',()=>expect(reportCategories).toContain('Speed camera'));
});
describe('Navigation estimates',()=>{
  it('converts a measured route distance to miles',()=>expect(formatDistance(1609.344)).toBe('1.0 mi'));
  it('converts a measured route distance to kilometers',()=>expect(formatDistance(2500,true)).toBe('2.5 km'));
  it('converts route duration to minutes',()=>expect(formatDuration(900)).toBe('15 min'));
  it('generates directions using road names and maneuver',()=>expect(stepLabel({distance:250,name:'Broadway',maneuver:{type:'turn',modifier:'right'}})).toBe('Turn right onto Broadway'));
});
describe('OSRM route planning',()=>{
  const start:Place={name:'Start',detail:'',lat:40.7,lon:-74};
  const end:Place={name:'End',detail:'',lat:40.8,lon:-73.9};
  afterEach(()=>vi.unstubAllGlobals());
  it('requests and returns alternate driving routes from OSRM',async()=>{
    const routes:DrivingRoute[]=[{distance:1200,duration:200,geometry:{coordinates:[[-74,40.7],[-73.9,40.8]]},legs:[{steps:[]}]}];
    const fetchMock=vi.fn().mockResolvedValue({ok:true,json:async()=>({code:'Ok',routes})});
    vi.stubGlobal('fetch',fetchMock);
    await expect(getDrivingRoutes(start,end)).resolves.toEqual(routes);
    expect(fetchMock).toHaveBeenCalledWith('https://router.project-osrm.org/route/v1/driving/-74,40.7;-73.9,40.8?overview=full&geometries=geojson&steps=true&alternatives=true');
  });
  it('reports unavailable service and missing routes',async()=>{
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false}));
    await expect(getDrivingRoutes(start,end)).rejects.toThrow('Route planning is unavailable.');
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({code:'NoRoute',routes:[]})}));
    await expect(getDrivingRoutes(start,end)).rejects.toThrow('No driving route found');
  });
});