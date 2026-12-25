import sys
from pathlib import Path
sys.path.insert(0,str(Path('.cache/python').absolute()))
import parselmouth as pm
import numpy as np

for track in range(34,38):
    sound=pm.Sound(str(Path('docs/assets/audio')/f'{track}.mp3'))
    f=sound.to_pitch(time_step=0.005,pitch_floor=115,pitch_ceiling=365).selected_array['frequency']
    active=f[f>0]
    assert len(active)>24
    contour=np.array([np.median(part) for part in np.array_split(active,6)])
    print(track,contour.round().astype(int))
    if track==34: assert np.ptp(contour)<18
    if track==35: assert contour[-1]-contour[0]>50
    if track==36: assert min(contour[0],contour[-1])-min(contour[2:4])>18
    if track==37: assert contour[0]-contour[-1]>75
