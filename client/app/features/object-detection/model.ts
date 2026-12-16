import * as tf from "@tensorflow/tfjs";
import { load } from "@tensorflow-models/coco-ssd";

export async function loadDetector() {
  await tf.ready();
  return load({ base: "lite_mobilenet_v2" });
}
