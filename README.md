# ML Hub

Explore machine learning with text, images, sound, points and tabular data. Try a sample, inspect a prediction or train a classifier with your own examples.

## Live Demo

- **Frontend:** https://mlfolio-sai.vercel.app

The Workbench examples and browser tools remain available while the analysis server starts.

## Explore classical algorithms

Choose [Visualize](https://mlfolio-sai.vercel.app/models/visualize) to start a lesson. Each one runs locally, with an expandable guide to the process, use cases and limitations. A short experiment follows each visualizer.

| Question | Try this |
| --- | --- |
| Where do classifiers disagree? | [Algorithm comparison](https://mlfolio-sai.vercel.app/models/algorithm-comparison) fits two models on the same training rows. Compare neighbor votes, a tree or a nine-tree forest on the same held-out points. |
| How can a single point change a forecast? | [Linear regression](https://mlfolio-sai.vercel.app/models/linear-regression) fits a line to editable observations or an imported CSV. Add an outlier and compare the error. |
| Why might training get worse? | [Gradient descent](https://mlfolio-sai.vercel.app/models/gradient-descent) shows the optimizer on three loss surfaces. Compare small and large steps. |
| Which examples decide a label? | [K-nearest neighbors](https://mlfolio-sai.vercel.app/models/knn) shows distances and votes. Change the distance metric or K. |
| How do groups form without labels? | [K-means clustering](https://mlfolio-sai.vercel.app/models/k-means) alternates between assigning points and moving the centers. |
| Is a forest better than one tree? | [Random forest](https://mlfolio-sai.vercel.app/models/random-forest) compares both on the same table and shows each vote. Try the picnic data or a CSV. |

Point CSVs stay in the browser. Use numeric coordinates from 0 through 100 and a file up to 64 KB. Regression expects `x,y` and 2–50 rows. Comparison expects `x,y,label` and 8–150 rows with at least two examples each of A and B. A fixed shuffle reserves about 20% of each class for testing, with a minimum of one per class. Duplicate observations can appear on both sides of the split.

## Find a model

Choose **Explore**, **Train** or **Visualize** in the [library](https://mlfolio-sai.vercel.app/models). Filter by input to share a link such as `/models?input=Text`. Compatible filters carry across tasks.

| Try | What to look for |
| --- | --- |
| [Sentiment analysis](https://mlfolio-sai.vercel.app/models/sentiment-analysis) | Remove “not” and compare phrase weights with single words. Both logistic regressions learn from 96 synthetic English reviews. Their limited vocabulary can miss nuance or sarcasm. |
| [Text classifier](https://mlfolio-sai.vercel.app/models/text-classifier) | Train on messages, then compare TF-IDF cosine similarity to each class. Open Projects and CSV to save your work or import labeled examples. |
| [Embedding explorer](https://mlfolio-sai.vercel.app/models/embedding-explorer) | Compare a phrase with 18 example sentences. A small context model covers food, music and travel. Search uses 21 dimensions. The PCA map shows two. |
| [Neural network playground](https://mlfolio-sai.vercel.app/models/network-playground) | Train a network on clusters, rings or XOR. Change the points, layers, neurons or learning rate. Accuracy measures the training points. |
| [Audio classifier](https://mlfolio-sai.vercel.app/models/audio-classifier) | Start with generated chimes or use your own clips. Compare two sound classes by frequency content. The model ignores rhythm. |
| [Decision tree](https://mlfolio-sai.vercel.app/models/decision-tree) | Train on a sample or a CSV with 4–500 rows and 2–12 columns. Choose a categorical target, change feature values and trace the rules behind the result. |
| [Neural network visualizer](https://mlfolio-sai.vercel.app/models/digit-recognition#network) | Start with a 7, switch examples or draw, then compare input pixels, hidden activations and output scores. |

These demos run in the browser. Edge detection, color analysis and color tracking send input to the analysis server.

### Save a text project

Under **Projects and CSV**, name the project and choose **Save project**. This stores the training examples and test message for the current browser and site. Opening a trained project rebuilds the model from those examples. Edits require another save. Clearing site data deletes local copies.

**Export CSV** downloads labeled examples only. The file uses UTF-8 and two columns named `class` and `message`. To import it, provide at least two classes and two distinct messages per class. Keep one message per line, up to 50 classes, 5,000 messages and 512 KB. For example, save these rows in a CSV file.

```csv
class,message
Delivery,Track my order
Delivery,Missing package
Billing,Refund my payment
Billing,Duplicate charge
```

## Architecture

### Frontend
- **Framework:** Next.js 16 with TypeScript
- **Styling:** Tailwind CSS
- **Deployment:** Vercel
- **Features:** Dynamic model pages, real-time camera input, live preview

### Backend
- **Framework:** FastAPI with Python
- **Deployment:** Render
- **Models:** Color Analyzer, Edge Detector, Color Detector
- **Libraries:** OpenCV, Scikit-learn, NumPy, Pillow

## Train an image classifier

Open **Models → Train → Image classifier** or go directly to `/models/image-classifier`. This page works without the Python server.

1. Name at least two classes. Upload photos or start the camera and capture frames. Each class accepts 2–100 examples.
2. Select **Train model**. The browser downloads MobileNet on first use and trains a small classifier locally. Images stay on the device.
3. Test a new photo or use the live camera. The scores compare only the classes you supplied, even for unrelated inputs.
4. Wait for **Saved in this browser** before closing the tab. The most recent project opens automatically. Use **Saved projects** to switch or **New project** to start another.

### Save and transfer projects

ML Hub stores drafts, training photos and trained classifiers in IndexedDB for this browser profile and site. Clearing site data removes them. Keep a backup before switching devices or browsers. If autosave fails, export your project before leaving.

- **Export project** downloads a ZIP with project settings, class names, training images and the trained classifier when available. It includes the 224 × 224 cropped JPEG samples used for training. Only share it if you intend to share those photos. Project exports support up to 64 MiB of content.
- **Import project** opens an ML Hub project ZIP as a separate copy. Trained projects can predict immediately once MobileNet loads. Editing classes or examples clears the classifier so you can train again from the saved samples. Training starts from scratch each time.
- **Export model** downloads only the TensorFlow.js classifier and labels for external use. This ZIP cannot restore a project.

The model ZIP contains a TensorFlow.js classifier (`model.json` and `weights.bin`). The JSON includes ordered labels and MobileNet settings in `userDefinedMetadata`. To reuse the classifier, center-crop images to a square, resize to 224 × 224 and pass MobileNet v1 (alpha 0.5) embeddings from `infer(image, true)` to the classifier. MobileNet itself is downloaded separately.

## Local Development Setup

### Prerequisites
- Node.js 24 and npm
- Python 3.9+
- Git

### Backend Setup

1. **Navigate to the server directory:**
   ```bash
   cd server
   ```

2. **Create and activate virtual environment:**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   source venv/bin/activate  # macOS/Linux
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```

5. **Start the FastAPI server:**
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend will run on `http://localhost:8000`

### Frontend Setup

1. **Open a new terminal and navigate to the client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the analysis API** if it differs from `http://localhost:8000/api`.
   Set `NEXT_PUBLIC_API_BASE_URL` in `client/.env.local` or the deployment environment
   before building. Include the `/api` suffix. Next.js forwards model details and
   multipart inference from the site's own origin to the same API as the catalog.
   Rebuild after changing the URL.

4. **Start the development server:**
   ```bash
   npm run dev
   ```

Open `http://localhost:3000`. From `client/`, run `npm run lint`,
`node --test scripts/*.test.mjs tests/*.test.mjs` and `npm run build` to check the client.

With both servers running, run `node scripts/check-analysis.mjs` from `client/`.
To check a deployment, append its frontend URL. This submits a synthetic test
image to all three analysis models without using a camera or personal photos.

## Release checks

**Pages and API** runs on pull requests, merge queues and pushes to main. It checks lint, unit tests and a production build. Chromium exercises every catalog entry against a local FastAPI server at desktop and narrow phone widths. A simulated outage checks that a saved comparison survives and a retry produces a real edge map. All three server models also receive a synthetic image. Adding a model requires a matching entry in `client/e2e/pages.spec.mjs`.

To reproduce from `client/`, activate the Python environment with the server requirements installed. Set `NEXT_PUBLIC_API_BASE_URL` to `http://127.0.0.1:8000/api` before building. Run `npm ci`, `npx playwright install chromium`, `npm run build` and `npm run test:e2e`. Leave ports 3100 and 8000 free. Playwright starts and stops both servers. Failed CI runs retain browser traces and screenshots for seven days.

**Production smoke** runs the desktop checks against the public site after a successful Vercel production deployment. To repeat it, run the workflow manually on main in GitHub Actions. It uses the bundled car photo and a generated image. A failure reports a problem on the live site and does not roll back a release. Camera permission and live hardware still need manual testing.

## Project Structure

```
ml-hub/
├── client/                  # Next.js frontend
│   ├── app/
│   │   ├── (pages)/        # Route segments
│   │   ├── components/     # Shared components
│   │   ├── config/         # API configuration
│   │   └── features/       # Feature modules
│   └── public/             # Static assets
├── server/                  # FastAPI backend
│   ├── app/
│   │   ├── ml/             # ML models
│   │   ├── routes/         # API routes
│   │   ├── schemas/        # Data schemas
│   │   ├── services/       # Business logic
│   │   └── utils/          # Utilities
│   └── requirements.txt    # Python dependencies
└── README.md
```

## Technologies Used

- Next.js 16
- TypeScript
- Tailwind CSS
- FastAPI
- OpenCV
- Scikit-learn
- NumPy
- Pydantic
