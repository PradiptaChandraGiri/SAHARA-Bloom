import hashlib, sys, joblib, json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.metrics import confusion_matrix

path = Path(sys.argv[1])
if hashlib.sha256(path.read_bytes()).hexdigest() != '83c48669e9e0f2c21028369f1474b0dbdd70b7252185da7ff2023c412bb8e625':
    raise ValueError('Model mismatch')
m = joblib.load(path)
m.n_jobs = 3
cm = np.zeros((3,3),int)
total = n = absolute = squared = 0
seen = set()
def band(a):
    return np.where(a<3.5,0,np.where(a<=6,1,2))
for df in pd.read_csv(sys.argv[2],chunksize=50000):
    total += len(df)
    data = df.loc[df.gender.isin(['Female','Male','Other']) & df.academic_year.isin([1,2,3,4]) & df.anxiety_score.between(0,10)].copy()
    x = pd.get_dummies(data,columns=['gender','academic_year']).reindex(columns=m.feature_names_in_,fill_value=0).astype(float)
    if not np.isfinite(x.values).all():
        raise ValueError('Missing data')
    seen.update(pd.util.hash_pandas_object(x,index=False).tolist())
    y = data.anxiety_score.to_numpy()
    p = m.predict(x).clip(0,10)
    n += len(x)
    absolute += abs(y-p).sum()
    squared += ((y-p)**2).sum()
    cm += confusion_matrix(band(y),band(p),labels=[0,1,2])
print(json.dumps(dict(rows=total,evaluated=n,unique_inputs=len(seen),mae=absolute/n,rmse=np.sqrt(squared/n),agreement=cm.trace()/n,matrix=cm.tolist(),note='Raw continuous inputs. Unknown overlap with original training data. No independent validation.'),indent=2))
