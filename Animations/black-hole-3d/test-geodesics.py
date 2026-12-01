#!/usr/bin/env python3
"""Check the shader's leapfrog capture behavior against Schwarzschild theory.
Dimensionless units: r_s=1. This is a regression check, not numerical validation
of every rendered ray, disk, camera or radiative transfer model.
"""
import math

def trace(impact):
    radius=40.; f=math.sqrt(1-1/radius); sine=impact*f/radius
    p=[radius,0.]; v=[-math.sqrt(1-sine*sine),sine/f]; l2=impact**2
    for step in range(160):
        r=math.hypot(*p)
        if r<1.015:return 'capture',step
        if r>125 and sum(p[i]*v[i] for i in (0,1))>0:return 'escape',step
        q=max(0,min(1,(r-4)/11)); q=q*q*(3-2*q)
        h=max(.025,min(6.,r*(.055+.065*q)))
        a=[-1.5*l2*x/r**5 for x in p]
        half=[v[i]+a[i]*h*.5 for i in (0,1)]
        nxt=[p[i]+half[i]*h for i in (0,1)]; nr=math.hypot(*nxt)
        a2=[-1.5*l2*x/max(nr,.5)**5 for x in nxt]
        v=[half[i]+a2[i]*h*.5 for i in (0,1)];p=nxt
    return 'unresolved',160

critical=3*math.sqrt(3)/2
assert trace(2.50)[0]=='capture'
assert trace(2.70)[0]=='escape'
assert trace(4.)[0]=='escape'
print(f'Schwarzschild critical impact parameter: {critical:.6f} r_s')
for b in (2.5,2.58,2.595,2.60,2.7,4.):print(f'b={b}: {trace(b)}')
print('Near-critical rays and finite step sizes remain approximate.')
# The chart uses Painlevé–Gullstrand radial coordinate speeds with r_s=c=1.
def radial_null_speed(r, outgoing):
    return -math.sqrt(1/r)+(1 if outgoing else -1)
assert radial_null_speed(1.5, True)>0
assert radial_null_speed(1., True)==0
assert radial_null_speed(.8, True)<0
assert all(radial_null_speed(r, False)<0 for r in (.8,1.,1.5))
print('Schematic radial null directions: outside, horizon, inside passed.')
# In geometric units, the Schwarzschild horizon is r_s=2M and the magnitude
# of radial tidal acceleration per unit separation is 2M/r³. Thus at the
# horizon and for a fixed body length the strength scales as M**-2.
def horizon_radial_tide(mass):
    radius=2*mass
    return 2*mass/radius**3
assert math.isclose(horizon_radial_tide(1)/horizon_radial_tide(10),100)
print('Schwarzschild horizon tidal scaling: M^-2 passed (fixed separation).')
