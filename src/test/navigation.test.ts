import { describe, expect, it } from 'vitest';
import { formatDistance,formatDuration,stepLabel } from '@/lib/navigation';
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