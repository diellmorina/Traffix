import { afterEach, describe, expect, it, vi } from 'vitest';
import { refreshLocationEveryFiveSeconds } from '@/lib/location-refresh';

afterEach(()=>vi.useRealTimers());
describe('five-second location refresh',()=>{
  it('requests fresh accurate GPS every five seconds and stops on cleanup',()=>{
    vi.useFakeTimers();
    const position={coords:{latitude:42.21,longitude:20.73}} as GeolocationPosition;
    const getCurrentPosition=vi.fn((success:PositionCallback)=>success(position));
    const geolocation={getCurrentPosition} as unknown as Geolocation;
    const onPosition=vi.fn();
    const stop=refreshLocationEveryFiveSeconds(geolocation,onPosition,vi.fn());
    vi.advanceTimersByTime(4999);
    expect(getCurrentPosition).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onPosition).toHaveBeenCalledWith(position);
    expect(getCurrentPosition).toHaveBeenLastCalledWith(expect.any(Function),expect.any(Function),{enableHighAccuracy:true,maximumAge:0,timeout:5000});
    vi.advanceTimersByTime(10000);
    expect(getCurrentPosition).toHaveBeenCalledTimes(3);
    stop();
    vi.advanceTimersByTime(10000);
    expect(getCurrentPosition).toHaveBeenCalledTimes(3);
  });
  it('does not overlap GPS requests or deliver a late fix after cleanup',()=>{
    vi.useFakeTimers();
    let success:PositionCallback=()=>{};
    const getCurrentPosition=vi.fn((callback:PositionCallback)=>{success=callback;});
    const onPosition=vi.fn();
    const stop=refreshLocationEveryFiveSeconds({getCurrentPosition} as unknown as Geolocation,onPosition,vi.fn());
    vi.advanceTimersByTime(15000);
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    stop();
    success({} as GeolocationPosition);
    expect(onPosition).not.toHaveBeenCalled();
  });
  it('retries after a failed GPS request',()=>{
    vi.useFakeTimers();
    const error={code:3} as GeolocationPositionError;
    const getCurrentPosition=vi.fn((_success:PositionCallback,failure?:PositionErrorCallback|null)=>failure?.(error));
    const onError=vi.fn();
    const stop=refreshLocationEveryFiveSeconds({getCurrentPosition} as unknown as Geolocation,vi.fn(),onError);
    vi.advanceTimersByTime(10000);
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    expect(onError).toHaveBeenCalledWith(error);
    stop();
  });
});