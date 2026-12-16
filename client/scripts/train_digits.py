"""Run from client with Python 3 and NumPy: python3 scripts/train_digits.py /path/to/mnist.npz

Training data: MNIST by Yann LeCun, Corinna Cortes and Christopher Burges.
https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz
Only the learned parameters are shipped. The test split is for evaluation only.
"""
import hashlib
from pathlib import Path
import sys
import numpy as np

path = Path(sys.argv[1])
assert hashlib.sha256(path.read_bytes()).hexdigest() == "731c5ac602752760c8e48fbffcf8c3b850d9dc2a2aedcf2cc48468fc17b673d1"
data = np.load(path)
x = data["x_train"].reshape(-1, 784).astype("f") / 255
labels = np.eye(10, dtype="f")[data["y_train"]]
rng = np.random.default_rng(42)


def weights(shape):
    return rng.standard_normal(shape, dtype="f") * np.float32((2 / shape[0]) ** 0.5)


# Row-major float32 arrays, in the same order used by the browser.
params = w1, b1, w2, b2 = [weights((784, 96)), np.zeros(96, "f"),
                            weights((96, 10)), np.zeros(10, "f")]
first = [np.zeros_like(p) for p in params]
second = [np.zeros_like(p) for p in params]
step = 0
for epoch in range(12):
    for ids in np.array_split(rng.permutation(len(x)), 300):
        batch = x[ids]
        hidden = np.maximum(0, batch @ w1 + b1)
        logits = hidden @ w2 + b2
        exp = np.exp(logits - logits.max(axis=1, keepdims=True))
        delta = (exp / exp.sum(axis=1, keepdims=True) - labels[ids]) / len(ids)
        back = (delta @ w2.T) * (hidden > 0)
        grads = [batch.T @ back, back.sum(axis=0), hidden.T @ delta, delta.sum(axis=0)]
        step += 1
        for p, g, m, v in zip(params, grads, first, second):
            m[:] = .9 * m + .1 * g
            v[:] = .999 * v + .001 * g * g
            p -= .002 * (m / (1 - .9**step)) / (np.sqrt(v / (1 - .999**step)) + 1e-8)
    print("Epoch", epoch + 1, flush=True)

test = data["x_test"].reshape(-1, 784).astype("f") / 255
scores = np.maximum(0, test @ w1 + b1) @ w2 + b2
print("Test accuracy:", (scores.argmax(axis=1) == data["y_test"]).mean())
with open("public/models/mnist-96.bin", "wb") as out:
    for p in params:
        p.astype("<f4").tofile(out)
