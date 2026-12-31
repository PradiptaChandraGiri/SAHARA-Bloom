"""Reproduce Bloom's UCI 697 academic benchmark from the repository root."""
import hashlib
import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import StratifiedGroupKFold

archive, schema, output = map(Path, sys.argv[1:])
def verify(path, digest):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unexpected file: {path}')

verify(archive, 'e90e55fd65ec462ae283ebeb2cca409319e3460ed898d8754f62fb35cc83a65d')
verify(schema, '04a4f477f3c2c0ba4313cce44e3f1d419b659c1284fe399409a1951bdc6e75c8')
columns = joblib.load(schema)
df = pd.read_csv(archive, sep=';', encoding='utf-8-sig')
df.columns = df.columns.str.strip()
assert list(df) == columns + ['Target'] and df.shape == (4424, 37)
assert not df.isna().any().any()
output.mkdir(exist_ok=True)
df.rename(columns={'Target':'target'}).to_csv(output/'academic.csv',index=False)
features = [f'Curricular units {term} sem ({field})'
            for term in ('1st','2nd') for field in ('enrolled','approved','grade')]
x, y = df[features], df.Target
groups = pd.util.hash_pandas_object(x,index=False)
split = StratifiedGroupKFold(n_splits=5,shuffle=True,random_state=42)
train,test = next(split.split(x,y,groups))
assert set(groups.iloc[train]).isdisjoint(groups.iloc[test])
report = dict(source='https://doi.org/10.24432/C5MC89',train=len(train),test=len(test),
              counts=y.value_counts().to_dict(),features=features,
              majorityBaseline=float((y.iloc[test]==y.iloc[train].mode()[0]).mean()))
for key, data in [('full',df[columns]),('browser',x)]:
    model = RandomForestClassifier(n_estimators=100,max_depth=7,min_samples_leaf=8,random_state=42)
    model.fit(data.iloc[train],y.iloc[train])
    pred = model.predict(data.iloc[test])
    report[key] = classification_report(y.iloc[test],pred,output_dict=True,zero_division=0)
    report[key]['matrix'] = confusion_matrix(y.iloc[test],pred,labels=model.classes_).tolist()
    print(key,report[key]['accuracy'],report[key]['Dropout'])
    joblib.dump(model,output/(key+'.joblib'))
trees = []
for estimator in model.estimators_:
    t = estimator.tree_
    trees.append([[int(t.feature[i]),float(t.threshold[i]),int(t.children_right[i])]
                  if t.feature[i]>=0 else t.value[i,0].tolist() + [-1]
                  for i in range(t.node_count)])
Path('public/dropout.json').write_text(json.dumps(dict(labels=model.classes_.tolist(),trees=trees),separators=(',',':')))
report['labels'] = model.classes_.tolist()
Path('dropout-report.json').write_text(json.dumps(report,indent=2))
rng = np.random.default_rng(29)
sample = []
for _ in range(200):
    row = []
    for term in range(2):
        n = int(rng.integers(1,10))
        passed = int(rng.integers(0,n+1))
        row.extend([n,passed,float(rng.uniform(10,20)) if passed else 0])
    sample.append(row)
scores = model.predict_proba(pd.DataFrame(sample,columns=features))
Path('tests/dropout-cases.json').write_text(json.dumps(list(zip(sample,scores.tolist()))))
print(len(train),len(test),report['majorityBaseline'],report['counts'])
