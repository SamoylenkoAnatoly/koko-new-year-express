import sys
from pathlib import Path
sys.path.insert(0,str(Path('.cache/python').absolute()))
import parselmouth as pm
import numpy as np

root=Path(sys.argv[1] if len(sys.argv)>1 else 'docs/assets/audio')
for track in range(34,38):
    sound=pm.Sound(str(root/f'{track}.mp3'))
    f=sound.to_pitch(time_step=0.005,pitch_floor=115,pitch_ceiling=365).selected_array['frequency']
    active=f[f>0]
    assert len(active)>24
    contour=np.array([np.median(part) for part in np.array_split(active,6)])
    print(track,contour.round().astype(int))
    if track==34:
        high=np.median(contour)
        assert np.ptp(contour)<30
    if track==35: assert contour[-1]-contour[0]>50
    if track==36:
        dip=min(contour[1:4])
        assert np.median(contour)<high-40 and contour[0]>dip and contour[-1]>dip+10
        if min(contour[0],contour[-1])-dip<18:
            print('Shallow third-tone dip: review by ear before release')
    if track==37: assert contour[0]-contour[-1]>75
