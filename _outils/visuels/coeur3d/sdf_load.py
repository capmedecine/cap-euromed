import numpy as np, trimesh, pickle
from scipy import ndimage as nd
from scipy.spatial import cKDTree
H=0.8; O=np.array([-50,-190,1165.]); N=(np.array([145,135,150])/H).astype(int)
def load(f):
    return trimesh.load(f'obj/{f}.obj',process=True,force='mesh')
