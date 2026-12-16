"""Run with Python and NumPy, passing the path to the ASLNow dataset checkout."""
import json
from pathlib import Path
import sys
import numpy as np

source = Path(sys.argv[1])
destination = Path(__file__).resolve().parents[1] / 'app/features/sign-language/poses.json'
letters = 'ABCDEFGHIKLMNOPQRSTUVWXY'
rng = np.random.default_rng(1234)
train, test = {}, {}
for letter in letters:
    samples = []
    for path in sorted((source / letter).glob('*.json')):
        points = np.array([[p[k] for k in 'xyz'] for p in json.loads(path.read_text())])
        points -= points[0].copy()
        points /= np.linalg.norm(points)
        samples.append(points.flatten())
    data = rng.permutation(samples)
    test[letter], train[letter] = np.split(data, [len(data)//5])

# Fit several centroids per sign to represent variation across hands and angles.
poses = {}
for letter, data in train.items():
    centers = data[:16].copy()
    for step in range(20):
        distance = ((data[:,None] - centers)**2).sum(axis=2)
        cluster = distance.argmin(axis=1)
        for i in range(len(centers)):
            members = data[cluster == i]
            if len(members):
                centers[i] = members.mean(axis=0)
                centers[i] /= np.linalg.norm(centers[i])
    poses[letter] = (centers*10000).round().astype(int).tolist()

destination.write_text(json.dumps(poses,separators=(',',':'))+'\n')
centers = np.array(list(poses.values())) / 10000
correct = accepted = count = 0
for label, data in test.items():
    for sample in data:
        mirror = sample.copy()
        mirror[::3] *= -1
        scores = np.maximum(centers @ sample, centers @ mirror).max(axis=1)
        count += 1
        best, runner = scores.argsort()[-2:][::-1]
        if scores[best] >= .94 and scores[best]-scores[runner] >= .004:
            accepted += 1
            correct += letters[best] == label
print(f'{count} held out, {accepted} accepted, {correct} correct')
