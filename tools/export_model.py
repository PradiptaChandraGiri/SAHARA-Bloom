"""Run only on trusted copies of SAHARA's original joblib files."""
import hashlib, json, sys
from pathlib import Path
import joblib
import numpy as np
import pandas as pd

def load(name, digest):
    path = Path(sys.argv[1]) / (name + '.pkl')
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(name)
    return joblib.load(path)

model = load('final_anxiety_model','83c48669e9e0f2c21028369f1474b0dbdd70b7252185da7ff2023c412bb8e625')
columns = load('anxiety_columns','fef828f9dc99aea65c1bd37c8fa7e1d7c2b36aa994209fc9dedd1aa85422c835')
assert columns == list(model.feature_names_in_) and len(model.estimators_) == 100
with open('../private-anxiety.bin','wb') as f:
    for estimator in model.estimators_:
        t = estimator.tree_
        f.write(t.node_count.to_bytes(4,'little'))
        nodes = np.empty(t.node_count, dtype=[('feature','i1'),('right','<i4'),('value','<f8')])
        branch = t.feature >= 0
        assert np.all(t.children_left[branch] == np.flatnonzero(branch)+1)
        nodes['feature'] = t.feature
        nodes['right'] = t.children_right
        nodes['value'] = np.where(branch,t.threshold,t.value[:,0,0])
        f.write(nodes.tobytes())
rng = np.random.default_rng(42)
x = rng.uniform([16,0,1,0,1,0,0,1,0,0,1,1],[40,12,10,100,10,12,7,10,16,16,10,10],(200,12))
for i in [0,2,4,6,7,10,11]:
    x[:,i] = x[:,i].round()
x = np.column_stack([x,np.eye(3)[np.arange(200)%3,1:],np.eye(4)[np.arange(200)%4,1:]])
y = model.predict(pd.DataFrame(x,columns=columns))
Path('tests/anxiety.json').write_text(json.dumps(list(zip(x.tolist(),y.tolist()))))
print(hashlib.sha256(Path('../private-anxiety.bin').read_bytes()).hexdigest())
