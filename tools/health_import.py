"""Convert a single device's Apple export or a daily Android aggregate JSON file."""
import argparse
import csv
import json
from collections import Counter, defaultdict
from datetime import datetime, date
from pathlib import Path
from xml.etree import ElementTree

p = argparse.ArgumentParser()
p.add_argument('input',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--source')
args = p.parse_args()
rows = []
if args.input.suffix == '.xml':
    if not args.source:
        p.error('Choose one sourceName with --source')
    steps = Counter()
    sleep = defaultdict(list)
    for _, el in ElementTree.iterparse(args.input):
        a = el.attrib
        if el.tag == 'Record' and a.get('sourceName') == args.source:
            kind = a.get('type')
            if kind == 'HKQuantityTypeIdentifierStepCount':
                steps[a['startDate'][:10]] += int(a['value'])
            if kind == 'HKCategoryTypeIdentifierSleepAnalysis' and a['value'].startswith('HKCategoryValueSleepAnalysisAsleep'):
                start,end = (datetime.strptime(a[k],'%Y-%m-%d %H:%M:%S %z') for k in ('startDate','endDate'))
                if end <= start:
                    raise ValueError('Invalid interval')
                sleep[end.date().isoformat()].append((start,end))
        el.clear()
    for day in steps.keys() & sleep.keys():
        seconds = 0
        last = None
        for start,end in sorted(sleep[day]):
            if last:
                start = max(last,start)
            seconds += max(0,(end-start).total_seconds())
            last = max(start,end)
        rows.append((day,steps[day],round(seconds/3600,2)))
else:
    for row in json.loads(args.input.read_text()):
        rows.append((row['date'],row['steps'],round(row['sleepMinutes']/60,2)))
if not 1 <= len(rows) <= 366 or len(set(r[0] for r in rows)) != len(rows):
    raise ValueError('Expected 1–366 unique days with both measures')
for day,count,hours in rows:
    if date.fromisoformat(day).isoformat()!=day or date.fromisoformat(day)>date.today() or type(count)!=int or not 0<=count<=999999 or not 0<=hours<=24:
        raise ValueError('Invalid daily record')
with args.output.open('x',newline='') as file:
    writer = csv.writer(file)
    writer.writerow(['date','steps','sleep_hours'])
    writer.writerows(sorted(rows))
