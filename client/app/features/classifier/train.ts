import { strToU8 } from "fflate";
import { settings, type Model } from "./project";
import * as tf from "@tensorflow/tfjs";
import * as mobilenet from "@tensorflow-models/mobilenet";

const config = settings.mobilenet;
let backbone: Promise<mobilenet.MobileNet> | undefined;

async function encoderForImages() {
  await tf.ready();
  backbone ??= mobilenet.load(config).catch((error) => {
    backbone = undefined;
    throw error;
  });
  return backbone;
}

// Use the fixed MobileNet embedding and dense layer, including for restored projects.
export async function predict(
  model: Model,
  source: HTMLCanvasElement | HTMLImageElement,
  classes: number,
) {
  const encoder = await encoderForImages();
  const data = new Float32Array(
    model.weights.buffer,
    model.weights.byteOffset,
    model.weights.byteLength / 4,
  );
  const output = tf.tidy(() => {
    const kernel = tf.tensor2d(data.subarray(0, 512 * classes), [512, classes]);
    const bias = tf.tensor1d(data.subarray(512 * classes));
    return tf.softmax(
      tf.add(tf.matMul(encoder.infer(source, true), kernel), bias),
    );
  });
  try {
    return Array.from(await output.data());
  } finally {
    output.dispose();
  }
}

export async function train(
  classes: { name: string; samples: string[] }[],
  progress: (message: string) => void,
  signal: AbortSignal,
): Promise<Model> {
  const encoder = await encoderForImages();
  const features: number[][] = [];
  const labels: number[][] = [];
  const total = classes.reduce((sum, group) => sum + group.samples.length, 0);
  for (const [index, group] of classes.entries()) {
    for (const sample of group.samples) {
      signal.throwIfAborted();
      progress(`Reading image ${features.length + 1} of ${total}…`);
      const image = new Image();
      image.src = sample;
      await image.decode();
      const embedding = encoder.infer(image, true);
      try {
        features.push(Array.from(await embedding.data()));
        labels.push(classes.map((_, i) => Number(i === index)));
      } finally {
        embedding.dispose();
      }
      if (features.length % 4 === 0) await tf.nextFrame();
    }
  }

  const head = tf.sequential();
  head.add(
    tf.layers.dense({
      inputShape: [features[0].length],
      units: classes.length,
      activation: "softmax",
      kernelInitializer: "zeros",
    }),
  );
  const optimizer = tf.train.adam(0.003);
  const xs = tf.tensor2d(features);
  const ys = tf.tensor2d(labels);
  try {
    head.compile({ optimizer, loss: "categoricalCrossentropy" });
    await head.fit(xs, ys, {
      epochs: settings.epochs,
      callbacks: {
        onEpochEnd: async (epoch) => {
          progress(`Training · ${epoch + 1} of ${settings.epochs} epochs`);
          if (signal.aborted) head.stopTraining = true;
        },
      },
    });
    signal.throwIfAborted();
    head.setUserDefinedMetadata({
      labels: classes.map((c) => c.name.trim()),
      mobilenet: config,
    });
    let model: Model | undefined;
    await head.save(
      tf.io.withSaveHandler(async (artifacts) => {
        const { weightData, weightSpecs, ...metadata } = artifacts;
        if (!weightData || !weightSpecs)
          throw new Error("Missing classifier weights");
        model = {
          json: strToU8(
            JSON.stringify({
              ...metadata,
              weightsManifest: [
                { paths: ["weights.bin"], weights: weightSpecs },
              ],
            }),
          ),
          weights: new Uint8Array(tf.io.concatenateArrayBuffers(weightData)),
        };
        return {
          modelArtifactsInfo: tf.io.getModelArtifactsInfoForJSON(artifacts),
        };
      }),
    );
    if (!model) throw new Error("Could not serialize classifier");
    return model;
  } finally {
    head.dispose();
    tf.dispose([xs, ys]);
    optimizer.dispose();
  }
}
