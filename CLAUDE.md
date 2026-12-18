# ML Hub

ML Hub is a machine learning playground for text, vision, audio, point sets and tabular data. Next.js serves the UI and browser models. FastAPI handles edge detection, color analysis and color tracking. Keep browser models usable when the API is slow or offline.

## Run locally

Run each block from the repository root in a separate terminal. Use Node 24 for the TypeScript tests. The default URLs work without environment files.

**Client** · Next.js 16, React 19, TypeScript and Tailwind CSS 4

```sh
cd client
npm ci
npm run dev
```

Open `http://localhost:3000`. To use another API, set `NEXT_PUBLIC_API_BASE_URL` in `client/.env.local`. Include the `/api` suffix as in the default `http://localhost:8000/api`.

**API** · FastAPI, OpenCV and scikit-learn

```sh
cd server
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

Reuse an existing virtual environment by starting at the activation step inside `server/`. For a different frontend origin, set `ALLOWED_ORIGINS` in `server/.env` to a comma-separated list of origins. It defaults to `http://localhost:3000`.

## Where to make changes

- **Guided visualizers** — Reuse the lesson layout under `client/app/features/algorithms/`. Register the tool in `algorithms` in the model catalog and cover the initial control in `client/e2e/pages.spec.mjs`. Add a dedicated interaction test and deterministic unit tests for the calculations.

- **Visualization engine** — Compose the shared `Plot`, `RegionMap`, `PointFile`, `Playback` and `Metrics` components in `features/algorithms/` as needed. Pass a step callback that changes with each new simulation state. Use `datasets.ts` for seedable examples and coordinate validation. For comparison, fit only the training rows from `partition` and return a predictor from `algorithm-comparison/model.ts`. Use the shared test rows for scoring. Query movement reads the cached map without retraining.
- **Browser models** — Add a dedicated route under `client/app/(pages)/models/`, keep model logic in `client/app/features/`, and register its task and inputs in `localModels` in `features/models-page/catalog.ts`. Add a preview in `preview.tsx`. The same catalog exports the featured Workbench list as `examples`.
- **API models** — Implement the model in `server/app/ml/` and update both `MODEL_METADATA` and `MODEL_REGISTRY` in `server/app/services/registry.py`. The file `ml/image_classifier.py` contains the edge detector. The trainable image classifier lives in `client/app/features/classifier/`.
- **Inference** — Trace requests from `client/app/(pages)/models/[id]/page.tsx` through `server/app/routes/models.py` to `services/model_service.py`. The endpoint `POST /api/models/{model_id}/infer` accepts multipart field `file`. Color detection also requires a hex color in `data`. Keep the Pydantic schema, client types and output components in sync.
- **UI** — Read `design.md` before changing layouts. Shared styles live in `client/app/globals.css`. Preserve keyboard control of the comparison slider, mobile input-before-result order and access to navigation during loading or errors.

## Data and camera behavior

- Text projects save explicitly to localStorage. CSV importers share `features/shared/csv.ts` and apply separate limits. Keep text, table and audio processing local. Capture microphone audio only on request and release the stream after capture or cancellation.

- Keep image classifier photos and training on the device. Projects persist in IndexedDB. A project ZIP includes photos and can restore a project. A model ZIP contains only the classifier and labels. See `README.md` for preprocessing and export details.
- Start the camera only on user action. Color tracking sends frames to FastAPI. Stop media tracks and cancel processing loops when the user stops the camera or leaves the page.

## Verify changes

1. For client changes, run these checks from `client/`. The Node tests cover the catalog, text models, digit network, fingerspelling and gestures.

   ```sh
   npm run lint
   node --test scripts/*.test.mjs tests/*.test.mjs
   npm run build
   ```

2. For API changes, start FastAPI and smoke-test the affected endpoint. From the repository root, these commands check health, discovery and image inference.

   ```sh
   curl -fsS http://localhost:8000/health
   curl -fsS http://localhost:8000/api/models/
   curl -fsS -F file=@client/public/examples/tiger.jpg \
     http://localhost:8000/api/models/edge-detector/infer -o /dev/null
   ```

3. For UI changes, exercise the affected route at desktop and phone widths. For library changes, also check that local models remain accessible with FastAPI stopped and that retry works after it starts.
