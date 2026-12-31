"""Offline only. Use de-identified, separately held-out data for evaluation."""
import argparse
import hashlib
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import confusion_matrix, mean_absolute_error

parser = argparse.ArgumentParser()
parser.add_argument('models', type=Path)
parser.add_argument('task', choices=['anxiety','dropout'])
parser.add_argument('csv', type=Path)
parser.add_argument('--template',action='store_true')
args = parser.parse_args()
hashes = {
    'dropout_columns':'04a4f477f3c2c0ba4313cce44e3f1d419b659c1284fe399409a1951bdc6e75c8',
    'dropout_label_encoder':'25f54a0e35c8ac5677edb1eca234b2fe5bd120a333a08095834b88edfad24ae7',
    'final_dropout_model':'00fad3cfaf1bb3a46de14bab531ff8aed88f96ac33e5829532ca9086c1891835',
    'anxiety_columns':'fef828f9dc99aea65c1bd37c8fa7e1d7c2b36aa994209fc9dedd1aa85422c835',
    'final_anxiety_model':'83c48669e9e0f2c21028369f1474b0dbdd70b7252185da7ff2023c412bb8e625'
}

def load(name):
    path = args.models / (name+'.pkl')
    if hashlib.sha256(path.read_bytes()).hexdigest() != hashes[name]:
        raise ValueError(name)
    return joblib.load(path)

columns = load(args.task+'_columns')
if args.template:
    pd.DataFrame(columns=[*columns,'target']).to_csv(args.csv,index=False,mode='x')
    raise SystemExit()
data = pd.read_csv(args.csv)
target = data.pop('target') if 'target' in data else None
if data.empty or set(data.columns) != set(columns):
    raise ValueError('Use exact template fields without identifiers')
x = data[columns].apply(pd.to_numeric,errors='raise')
if not np.isfinite(x.values).all():
    raise ValueError('Missing or non-finite features')
model = load('final_'+args.task+'_model')
if list(model.feature_names_in_) != columns:
    raise ValueError('Feature mismatch')
if args.task == 'dropout':
    encoder = load('dropout_label_encoder')
    pred = encoder.inverse_transform(model.predict(x))
    labels = encoder.classes_
    if target is None:
        print(pd.DataFrame(model.predict_proba(x),columns=encoder.inverse_transform(model.classes_)).assign(outcome=pred).to_csv(index=False))
        raise SystemExit()
    if not target.isin(labels).all():
        raise ValueError('Unknown target')
else:
    if target is None or not target.between(0,10).all():
        raise ValueError('Expected target from 0 through 10')
    scores = model.predict(x).clip(0,10)
    print('MAE',mean_absolute_error(target,scores),'RMSE',np.sqrt(np.mean((target-scores)**2)))
    def band(v):
        return np.where(v<3.5,'Low',np.where(v<=6,'Moderate','High'))
    target, pred = band(target), band(scores)
    labels = ['Low','Moderate','High']
print('N',len(x),'class agreement',np.mean(target==pred))
print('Rows observed, columns predicted',labels)
print(confusion_matrix(target,pred,labels=labels))
